import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";
import {
  bestScores,
  communityCache,
  ensureIndexes,
  players,
} from "../src/models";
import {
  campaign,
  fresh,
  initial,
  move,
  puzzle,
  solver,
  update,
  weekDays,
  type Puzzle,
  type Save,
} from "../src/engine/domain";

function solve(s: Save, p: Puzzle) {
  const run = fresh(s, p),
    search = solver(p.target);
  let board = p.board;
  while (search(board).ways && search(board).next !== -1) {
    const c = search(board).next;
    run.path.push(c);
    board = move(board, c);
  }
  return update({ ...s, current: p }, run);
}

test("materialized leaderboard stays exact on replays, ties and non-classic wins with indexed queries", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("scale_leaderboard");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  await ensureIndexes(db);

  const indexes = await players(db).indexes();
  assert.ok(
    indexes.some(
      (idx) =>
        idx.key["leaderboard.total"] === -1 && idx.key["account.name"] === 1,
    ),
    "Expected compound leaderboard index on players",
  );

  const signup = await app.inject({
    method: "POST",
    url: "/v1/auth/signup",
    payload: { email: "scale@example.org", password: "scale password" },
  });
  assert.equal(signup.statusCode, 201);
  const { token, name } = signup.json();
  const headers = { authorization: "Bearer " + token };

  // Non-classic win updates best without counting toward Classic total/levels.
  const daily = puzzle("daily", 0);
  let board = daily.board;
  const dailyPath: number[] = [];
  const solveDaily = solver();
  while (solveDaily(board).next !== -1) {
    const next = solveDaily(board).next;
    dailyPath.push(next);
    board = move(board, next);
  }
  const dailyRes = await app.inject({
    method: "POST",
    url: "/v1/me/wins",
    headers,
    payload: { id: randomUUID(), key: daily.key, path: dailyPath, guided: false },
  });
  assert.equal(dailyRes.statusCode, 200);
  const dailyScore = dailyRes.json().score;

  // Classic level 0 win (shortest 2 moves => 150 pts).
  const c0 = await app.inject({
    method: "POST",
    url: "/v1/me/wins",
    headers,
    payload: { id: randomUUID(), key: "classic/0", path: [2, 12], guided: false },
  });
  assert.equal(c0.statusCode, 200);
  assert.equal(c0.json().score, 150);

  // Duplicate win with same score must not double-count total or levels.
  const c0Dup = await app.inject({
    method: "POST",
    url: "/v1/me/wins",
    headers,
    payload: { id: randomUUID(), key: "classic/0", path: [2, 12], guided: false },
  });
  assert.equal(c0Dup.statusCode, 200);

  const stored = await players(db).findOne({ "account.name": name });
  assert.ok(stored && "leaderboard" in stored && stored.leaderboard);
  assert.equal(stored.leaderboard.total, 150);
  assert.equal(stored.leaderboard.levels, 1);
  assert.equal(stored.leaderboard.best, Math.max(150, dailyScore));
  assert.equal(await bestScores(db).countDocuments({ user: stored._id }), 2);

  // Check CDN cache headers: anonymous gets public cache, authenticated gets no-store.
  const anon = await app.inject({ method: "GET", url: "/v1/leaderboard" });
  assert.match(String(anon.headers["cache-control"]), /^public, max-age=10/);
  const authed = await app.inject({
    method: "GET",
    url: "/v1/leaderboard",
    headers,
  });
  assert.equal(authed.headers["cache-control"], "no-store");
  assert.equal(authed.json().me.total, 150);
  assert.equal(authed.json().me.rank, 1);
});

test("shared community cache coordinates across API instances and delta backup validation catches tampering", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("scale_cache_delta");
  const app1 = api(db);
  const app2 = api(db);
  t.after(async () => {
    await app1.close();
    await app2.close();
    await client.close();
    await mongo.stop();
  });
  await ensureIndexes(db);

  // Populate shared community forest cache via app1, verify it exists in MongoDB for app2.
  const res1 = await app1.inject({ method: "GET", url: "/v1/community" });
  assert.equal(res1.statusCode, 200);
  assert.match(String(res1.headers["cache-control"]), /^public, max-age=10/);
  const cachedCount = await communityCache(db).countDocuments();
  assert.equal(cachedCount, 1);
  const res2 = await app2.inject({ method: "GET", url: "/v1/community" });
  assert.deepEqual(res2.json(), res1.json());

  // Test delta backup validation: valid multi-mode save + fast delta update + tamper detection.
  const signup = await app1.inject({
    method: "POST",
    url: "/v1/auth/signup",
    payload: { email: "delta@example.org", password: "delta password" },
  });
  const { token } = signup.json();
  const headers = { authorization: "Bearer " + token };

  let save: Save = initial;
  for (const p of [...campaign.slice(0, 3), ...weekDays(0), puzzle("weekly", 0)])
    save = solve(save, p);

  const firstPut = await app1.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 0, save },
  });
  assert.equal(firstPut.statusCode, 200, firstPut.body);

  // Delta update adding just classic/3 succeeds.
  const nextSave = solve(save, campaign[3]);
  const secondPut = await app1.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 1, save: nextSave },
  });
  assert.equal(secondPut.statusCode, 200, secondPut.body);

  // Deleting a prerequisite daily record while keeping weekly/0 must still be rejected.
  const tampered = structuredClone(nextSave);
  delete tampered.records["daily/0"];
  const badPut = await app1.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 2, save: tampered },
  });
  assert.equal(badPut.statusCode, 422);

  // Modifying a previously verified record to an illegal path must still be rejected.
  const corrupt = structuredClone(nextSave);
  corrupt.records["classic/0"].flowers[0].path = [0];
  const corruptPut = await app1.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 2, save: corrupt },
  });
  assert.equal(corruptPut.statusCode, 422);
});

