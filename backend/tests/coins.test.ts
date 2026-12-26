import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";
import { ensureIndexes } from "../src/models";
import {
  campaign,
  companionItemId,
  fresh,
  initial,
  move,
  solver,
  update,
  type Puzzle,
  type Save,
} from "../src/engine/domain";

function solve(s: Save, p: Puzzle): Save {
  const run = fresh(s, p);
  const search = solver(p.target);
  let board = p.board;
  while (search(board).ways && search(board).next !== -1) {
    const c = search(board).next;
    run.path.push(c);
    board = move(board, c);
  }
  return update({ ...s, current: p }, run);
}

test("backend validates coin purchases, rejects forged unlocks and exposes public garden props", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("coins_test");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  await ensureIndexes(db);

  const signup = await app.inject({
    method: "POST",
    url: "/v1/auth/signup",
    payload: { email: "coins@example.org", password: "coin test password" },
  });
  assert.equal(signup.statusCode, 201);
  const { token, name } = signup.json();
  const headers = { authorization: "Bearer " + token };

  // Forging an unlock with 0 earned coins is rejected (422)
  const forged = await app.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: {
      revision: 0,
      save: {
        ...initial,
        world: { unlocked: [companionItemId("cactus")] },
      },
    },
  });
  assert.equal(forged.statusCode, 422);

  // Equipping a locked companion without unlocking is rejected (422)
  const lockedCompanion = await app.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: {
      revision: 0,
      save: { ...initial, companion: "fox" },
    },
  });
  assert.equal(lockedCompanion.statusCode, 422);

  // Earn enough coins (45 Classic levels => >= 1,100 coins) to buy Cactus (450) + Wind Chimes (600)
  let save: Save = initial;
  for (const p of campaign.slice(0, 45)) save = solve(save, p);
  const validSave: Save = {
    ...save,
    companion: "cactus",
    world: {
      ...save.world,
      unlocked: [companionItemId("cactus"), "prop_wind_chimes"],
      props: ["wind_chimes"],
      publicGarden: true,
    },
  };
  const ok = await app.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 0, save: validSave },
  });
  assert.equal(ok.statusCode, 200, ok.body);

  // Public garden visit exposes purchased garden props
  const gardens = await app.inject({
    method: "GET",
    url: "/v1/community/gardens?name=" + encodeURIComponent(name),
  });
  assert.equal(gardens.statusCode, 200);
  assert.deepEqual(gardens.json().gardens[0].props, ["wind_chimes"]);

  // Equipping a locked board theme is rejected (422)
  const lockedTheme = await app.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: {
      revision: 1,
      save: {
        ...validSave,
        world: { ...validSave.world, boardTheme: "sakura_dawn" },
      },
    },
  });
  assert.equal(lockedTheme.statusCode, 422);
});

