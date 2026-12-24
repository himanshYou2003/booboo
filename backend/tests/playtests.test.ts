import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";

test("Reports only increment bounded anonymous age cohorts", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri());
  const db = client.db("reports");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  const url = "/v1/playtests";
  const submit = (patch: Record<string, unknown> = {}) =>
    app.inject({
      method: "POST",
      url,
      payload: {
        age: "7",
        returns: [1, 7],
        firstLevel: true,
        firstMeadow: false,
        merge: 13,
        slowFrame: 2,
        worst: 52,
        garden: 1,
        replay: 3,
        challengeOpen: 1,
        challengeComplete: 0,
        invitedStart: 1,
        rating: 2,
        ...patch,
      },
    });
  for (const patch of [
    { email: "abc" },
    { age: "0" },
    { merge: -1 },
    { rating: 3 },
    { slowFrame: 14 },
    { garden: 1_000_001 },
  ])
    assert.equal((await submit(patch)).statusCode, 400);
  assert.equal((await app.inject({ url })).statusCode, 404);
  assert.equal((await submit()).statusCode, 204);
  assert.equal(
    (await submit({ worst: 25, garden: 0, rating: 1 })).statusCode,
    204,
  );
  const rows = await db.collection("playtests").find().toArray();
  assert.equal(rows.length, 1);
  const row = rows[0];
  assert.match(String(row._id), /^\d{4}-\d{2}-\d{2}\/7$/);
  assert.ok(row.expires instanceof Date);
  assert.equal(row.reports, 2);
  assert.equal(row.worstMs, 52);
  assert.equal(row.merges, 26);
  assert.equal(row.gardenDiscovery, 1);
  assert.equal(row.lots, 1);
  assert.equal(row.day7, 2);
  assert.equal(row.day30, 0);
  assert.ok(!("returns" in row));
  assert.ok(!("rating" in row));
  for (const status of [204, 204, 429])
    assert.equal((await submit()).statusCode, status);
});

import { randomUUID } from "node:crypto";
import { retentionReport } from "../src/routes/retention";

test("Retention counts consenting installations once, waits for closed UTC days and honors revocation", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri());
  const db = client.db("cohorts");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  const token = randomUUID();
  const post = (action: string, body: Record<string, string> = { token }) =>
    app.inject({
      method: "POST",
      url: "/v1/retention/" + action,
      payload: body,
    });
  assert.equal(
    (await post("join", { token, email: "secret" })).statusCode,
    400,
  );
  assert.equal((await post("join", { token: "bad" })).statusCode, 400);
  await post("visit");
  const table = db.collection("retention");
  assert.equal(await table.countDocuments(), 0);
  const join = await post("join");
  assert.equal(join.headers["x-ratelimit-limit"], "10");
  const today = join.json().cohort;
  await post("join");
  assert.equal(await table.countDocuments(), 1);
  assert.ok(!JSON.stringify(await table.findOne()).includes(token));
  assert.equal(
    (await table.indexes()).find((i) => i.name === "expires_1")
      ?.expireAfterSeconds,
    0,
  );
  await post("join", { token: randomUUID() });
  for (const d of [1, 7, 30]) {
    await table.updateMany({}, { $set: { cohort: today - d } });
    await Promise.all([post("visit"), post("visit")]);
    assert.equal((await retentionReport(db))[0][("D" + d) as "D1"], null);
    assert.equal(
      (await retentionReport(db, new Date((today + 1) * 86400000)))[0][
        ("D" + d) as "D1"
      ],
      "50.0%",
    );
  }
  assert.deepEqual(
    (await table.findOne({ "visits.0": 1 }))?.visits,
    [1, 7, 30],
  );
  assert.equal((await post("erase")).statusCode, 204);
  assert.equal((await post("erase")).statusCode, 204);
  assert.equal((await post("visit")).json().expired, true);
  assert.equal(await table.countDocuments(), 1);
  assert.equal(
    (await retentionReport(db, new Date((today + 92) * 86400000))).length,
    0,
  );
});
