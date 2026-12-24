import test from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";
import { campaign, points, reconstruct } from "../src/engine/domain";
import { hybrid } from "../../frontend/src/features/together/rewards";

test("Guest challenge verifies both finishes, scopes receipts and deduplicates parallel rewards", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri());
  const db = client.db("together");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  const post = (route: string, payload: Record<string, unknown>) =>
    app.inject({ method: "POST", url: "/v1/together/" + route, payload });
  const p = campaign[23];
  function solve(path: number[]) {
    const { flowers, board } = reconstruct(p, { path, guided: false });
    return { key: p.key, path, seed: flowers[points(board)[0]] };
  }
  const a = solve([7, 12, 17, 13]),
    b = solve([11, 13, 14, 12]);
  assert.equal((await post("invite", { ...a, path: [] })).statusCode, 400);
  assert.equal((await post("invite", { ...a, path: [1] })).statusCode, 422);
  const sent = await post("invite", a);
  assert.equal(sent.statusCode, 200, sent.body);
  assert.equal(sent.headers["x-ratelimit-limit"], "30");
  const { id, token } = sent.json();
  assert.notEqual(id, token);
  const finish = { ...b, id, parent: a.seed };
  assert.equal(
    (await post("finish", { ...finish, seed: a.seed })).statusCode,
    422,
  );
  assert.equal(
    (await post("finish", { ...finish, parent: b.seed })).statusCode,
    409,
  );
  const replies = await Promise.all([
    post("finish", finish),
    post("finish", finish),
  ]);
  assert.equal(replies[0].statusCode, 200, replies[0].body);
  assert.deepEqual(replies[0].json(), replies[1].json());
  const gift = replies[0].json();
  assert.equal(gift.seed, hybrid(a.seed, b.seed));
  assert.equal(new Date(gift.date).toISOString(), gift.date);
  assert.match(gift.date, /T00:00:00\.000Z$/);
  assert.deepEqual((await post("inbox", { tokens: [id] })).json(), []);
  assert.deepEqual((await post("inbox", { tokens: [token] })).json(), [gift]);
  assert.equal(await db.collection("wins").countDocuments(), 0);
  const col = db.collection<{ _id: string; expires: Date }>("together");
  assert.equal(
    JSON.stringify(await col.findOne({ _id: id })).includes(token),
    false,
  );
  await col.updateOne({ _id: id }, { $set: { expires: new Date(0) } });
  assert.equal((await post("finish", finish)).statusCode, 409);
  assert.deepEqual((await post("inbox", { tokens: [token] })).json(), []);
});
