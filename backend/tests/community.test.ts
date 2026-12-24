import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import { database } from "../scripts/database";
import { api } from "../src/api";
import { initial, puzzle, solver, move, won } from "../src/engine/domain";
import { ensureIndexes, wins } from "../src/models";
import { eventStart } from "../src/routes/community";

test("Weekly goals and daily varieties count verified puzzles and visits require explicit sharing", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("community");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  await ensureIndexes(db);
  const create = async (i: number) => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/auth/signup",
      payload: {
        email: "test" + i + "@example.org",
        password: "garden days",
        firstName: "Secret",
      },
    });
    assert.equal(res.statusCode, 201, res.body);
    return res.json();
  };
  const a = await create(1),
    b = await create(2);
  const headers = { authorization: "Bearer " + a.token };
  const gardens = async () =>
    (await app.inject({ method: "GET", url: "/v1/community/gardens" })).json()
      .gardens;
  assert.deepEqual(await gardens(), []);
  for (const [revision, publicGarden] of [true, false].entries()) {
    const res = await app.inject({
      method: "PUT",
      url: "/v1/me",
      headers,
      payload: {
        revision,
        save: {
          ...initial,
          world: {
            publicGarden,
            nickname: "Private",
            slots: [100, 200, 300, 400, 500, 600],
            season: 2,
            weather: 1,
            decor: [0, 42],
          },
        },
      },
    });
    assert.equal(res.statusCode, 200, res.body);
    const lookup = await app.inject({
      method: "GET",
      url: "/v1/community/gardens?name=" + encodeURIComponent(a.name),
    });
    assert.deepEqual(lookup.json().gardens, await gardens());
    assert.deepEqual(
      await gardens(),
      publicGarden
        ? [
            {
              name: a.name,
              slots: [100, 200, 300, 400, 500],
              season: 2,
              weather: 1,
              decor: [0],
              planted: 0,
            },
          ]
        : [],
    );
  }
  const daily = puzzle("daily", 0),
    path: number[] = [];
  let board = daily.board;
  const solve = solver();
  while (!won(board)) {
    const { next } = solve(board);
    assert.ok(next >= 0);
    path.push(next);
    board = move(board, next);
  }
  const submit = (token: string, key: string, path: number[]) =>
    app.inject({
      method: "POST",
      url: "/v1/me/wins",
      headers: { authorization: "Bearer " + token },
      payload: { id: randomUUID(), path, key, guided: false },
    });
  assert.equal((await submit(a.token, "classic/0", [2])).statusCode, 422);
  for (const token of [a.token, b.token]) {
    assert.equal((await submit(token, daily.key, path)).statusCode, 200);
    assert.equal((await submit(token, daily.key, path)).statusCode, 200);
    const result = await submit(token, "classic/0", [2, 12]);
    assert.equal(result.statusCode, 200);
    // Move the two Classic wins into the previous UTC week.
  }
  const start = eventStart(Date.now());
  await wins(db).updateMany(
    { key: "classic/0" },
    { $set: { at: new Date(start - 1000).toISOString() } },
  );
  const stats = await app.inject({
    method: "GET",
    url: "/v1/community",
    headers,
  });
  assert.deepEqual(stats.json(), {
    start,
    goal: 8,
    contributors: 2,
    flowers: 2,
    mine: 1,
  });
  assert.equal(
    (await app.inject({ method: "GET", url: "/v1/community" })).json().mine,
    0,
  );
  const small = await app.inject({
    method: "GET",
    url: "/v1/community/daily?day=0",
  });
  assert.deepEqual(small.json(), { waiting: true, minimum: 3 });
  const third = await create(3);
  assert.equal((await submit(third.token, daily.key, path)).statusCode, 200);
  // A fresh API instance has no cached aggregate.
  const fresh = api(db);
  t.after(() => fresh.close());
  const varieties = (
    await fresh.inject({ method: "GET", url: "/v1/community/daily?day=0" })
  ).json();
  assert.deepEqual(varieties, {
    players: 3,
    average: path.length,
    varieties: 1,
    examples: varieties.examples,
  });
  assert.equal(varieties.examples.length, 1);
  assert.equal(
    (await app.inject({ method: "GET", url: "/v1/community/daily?day=-1" }))
      .statusCode,
    400,
  );
  assert.equal(
    (await app.inject({ method: "GET", url: "/v1/community/daily?day=999999" }))
      .statusCode,
    422,
  );
});
