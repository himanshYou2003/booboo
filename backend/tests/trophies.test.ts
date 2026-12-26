import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";
import { initial, reconstruct, update } from "../src/engine/domain";
import { validateSave } from "../src/validators/progress";

const original = { level: 1, path: [2, 12] };
const alternate = { level: 1, path: [2, 7, 17, 12] };
const won = update(initial, { path: original.path, guided: false });
const seed = won.records["classic/0"].flowers[0].seed;
const other = reconstruct(initial.current, {
  path: alternate.path,
  guided: false,
}).flowers[12];
const world = {
  trophies: [original, alternate],
  trophyAlbum: ["1:cm", "1:chrm"],
  trophyGoals: [
    { level: 1, finish: 12, counts: [], mask: 1 },
    { level: 42, finish: 12, counts: [2, 2, 6] },
  ],
  slots: [seed, 1, 2, 3, 4, other],
};

test("only replayable proof paths on won Classic levels can be pinned or archived", () => {
  // The second winning route is no longer in the rolling flower history.
  assert.deepEqual(validateSave({ ...won, world }).world, world);
  assert.throws(
    () => validateSave({ ...initial, world }),
    /Invalid trophy route/,
  );
  for (const bad of [
    { trophies: [{ level: 1, path: [2] }] },
    { trophies: [{ level: 1, path: [2, 12, 12] }] },
    { trophies: [{ level: 1, path: [0] }] },
    { trophies: [{ ...original, seed: 42 }] },
    { trophies: [original, original] },
    { trophies: [{ ...original, level: 0 }] },
    { trophies: Array(6).fill(original) },
    { trophyAlbum: ["1:c"] },
    { trophyAlbum: ["3:m"] },
    { trophyAlbum: ["1:cm", "1:cm"] },
    { trophyAlbum: ["1001:cm"] },
    { trophyAlbum: ["1:cz"] },
    { trophyGoals: Array(26).fill(world.trophyGoals[1]) },
    ...[{ counts: [] }, { counts: [3] }, { mask: 1 << 25 }, { finish: 25 }].map(
      (patch) => ({ trophyGoals: [{ ...world.trophyGoals[1], ...patch }] }),
    ),
  ]) {
    assert.throws(() => validateSave({ ...won, world: bad }));
  }
});

test("public garden opt-in discloses only matching trophy summaries in visible slot order", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("garden-trophies");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  const signup = await app.inject({
    method: "POST",
    url: "/v1/auth/signup",
    payload: {
      email: "trophy@example.org",
      firstName: "Private",
      password: "garden days",
    },
  });
  assert.equal(signup.statusCode, 201, signup.body);
  const { name, token } = signup.json();
  let revision = 0;
  async function visit(patch: {
    shareTrophies?: boolean;
    publicGarden?: boolean;
    slots?: number[];
  }) {
    const put = await app.inject({
      method: "PUT",
      url: "/v1/me",
      headers: { authorization: "Bearer " + token },
      payload: {
        revision,
        save: { ...won, world: { ...world, publicGarden: true, ...patch } },
      },
    });
    assert.equal(put.statusCode, 200, put.body);
    revision++;
    const get = await app.inject({
      method: "GET",
      url: "/v1/community/gardens",
    });
    assert.equal(get.statusCode, 200, get.body);
    return get.json().gardens;
  }
  const basic = { name, planted: 1, slots: world.slots.slice(0, 5), decor: [] };
  assert.deepEqual(await visit({}), [basic]);
  const trophy = {
    level: 1,
    seed,
    finish: 12,
    counts: [2, 6],
    perfect: true,
    mask: (1 << 2) | (1 << 5) | (1 << 9) | (1 << 15) | (1 << 19) | (1 << 22),
  };
  assert.deepEqual(await visit({ shareTrophies: true }), [
    { ...basic, trophies: [trophy] },
  ]);
  assert.deepEqual(await visit({ shareTrophies: true, slots: [other, seed] }), [
    {
      ...basic,
      slots: [other, seed],
      trophies: [
        {
          ...trophy,
          seed: other,
          counts: [2, 2, 2, 4],
          perfect: false,
          mask: (1 << 2) | (1 << 7) | (1 << 17) | (1 << 22),
        },
        trophy,
      ],
    },
  ]);
  assert.deepEqual(await visit({ shareTrophies: false }), [basic]);
  assert.deepEqual(
    await visit({ publicGarden: false, shareTrophies: true }),
    [],
  );
});
