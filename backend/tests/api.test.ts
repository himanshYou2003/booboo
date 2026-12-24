import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoClient } from "mongodb";
import { database } from "../scripts/database";
import { api } from "../src/api";
import { players, levels, signUpSchema } from "../src/models";
import { seed } from "../src/config/database";
import {
  Save,
  initial,
  campaign,
  trails,
  puzzle,
  weekDays,
  solver,
  move,
  update,
  fresh,
  Puzzle,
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

test("MongoDB catalog, players, gameplay and synchronized backups", async (t) => {
  const mongo = await database();
  t.after(async () => {
    await mongo.stop();
  });
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("bloom_test");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
  });
  await seed(db);
  assert.equal(await seed(db, false), 4351);
  await levels(db).deleteOne({ mode: "classic", i: 0 });
  await seed(db, false);
  assert.equal(await levels(db).countDocuments(), 4351);
  const get = async (url: string, token = "") =>
    app.inject({
      method: "GET",
      url,
      headers: { authorization: "Bearer " + token },
    });
  assert.equal((await get("/health")).json().ok, true);
  assert.equal((await get("/v1/me")).statusCode, 401);
  for (const [mode, n] of Object.entries({
    classic: 1000,
    masterpiece: 916,
    secret: 100,
    trail: 2103,
    daily: 1096,
    weekly: 52,
  })) {
    const response = await get("/v1/levels?mode=" + mode + "&limit=3");
    assert.equal(response.json().total, n);
    assert.equal(response.json().items.length, 3);
  }
  assert.equal(
    (await get("/v1/level?key=endless/1234")).json().board,
    puzzle("endless", 1234).board,
  );
  const post = async () =>
    app.inject({ method: "POST", url: "/v1/players", payload: {} });
  const first = await post(),
    second = await post();
  assert.equal(first.statusCode, 201);
  const token = first.json().token;
  assert.equal(await players(db).findOne({ _id: token }), null);
  const headers = { authorization: "Bearer " + token };
  let revision = 0;
  async function act(action: object, expected = 200) {
    const res = await app.inject({
      method: "POST",
      url: "/v1/me/actions",
      headers,
      payload: { action, revision },
    });
    assert.equal(res.statusCode, expected, res.body.slice(0, 140));
    if (expected === 200) assert.equal(res.json().revision, ++revision);
    return res.json();
  }
  await act({ type: "open", key: "weekly/0" }, 422);
  await act({ type: "open", key: "classic/1" }, 422);
  await act({ type: "open", key: "endless/0" }, 422);
  await act({ type: "open", key: "secret/0" }, 422);
  await act({ type: "open", key: "trail/0/12" }, 422);
  await act({ type: "move", cell: 1 }, 422);
  assert.equal((await act({ type: "hint", stage: 3 })).hint.cell, 2);
  await act({ type: "move", cell: 2 });
  await act({ type: "undo" });
  await act({ type: "restart" });
  await act({ type: "move", cell: 2 });
  assert.deepEqual((await act({ type: "move", cell: 12 })).save.order, [0]);
  await act({ type: "open", key: "classic/2" }, 422);
  await act({ type: "open", key: "classic/1" });
  await act({ type: "open", key: "classic/0" });
  await act({ type: "settings", values: { sound: false } });
  assert.equal(
    (await get("/v1/me", second.json().token)).json().save.order.length,
    0,
  );
  const put = (save: unknown, rev = revision) =>
    app.inject({
      method: "PUT",
      url: "/v1/me",
      headers,
      payload: { revision: rev, save },
    });
  let s = initial;
  for (const p of [
    ...campaign,
    ...weekDays(0),
    puzzle("weekly", 0),
    puzzle("secret", 0),
    ...trails,
    puzzle("endless", 3),
  ])
    s = solve(s, p);
  const corrupt = structuredClone(s);
  corrupt.records["classic/0"].flowers[0].path = [1];
  assert.equal((await put(corrupt)).statusCode, 422);
  assert.equal((await put({ ...s, order: [1, 1] })).statusCode, 422);
  assert.equal(
    (await put({ ...s, current: { key: "bad.key" } })).statusCode,
    400,
  );
  const writes = await Promise.all([put(s), put(s)]);
  assert.deepEqual(writes.map((w) => w.statusCode).sort(), [200, 409]);
  revision++;
  await act({ type: "cross", first: 0, second: 1 });
  await act({ type: "settings", values: { night: true } });
  const garden = (await get("/v1/me/garden", token)).json();
  assert.equal(garden.plants.length, 1000);
  assert.equal(garden.meadows.length, 100);
  assert.equal(garden.discoveries.at(-1), 1000);
  assert.equal(garden.hybrids.length, 2);
  assert.equal(garden.crosses.length, 1);
  assert.equal((await get("/v1/me", token)).json().save.night, true);
  const del = await app.inject({
    method: "DELETE",
    url: "/v1/me",
    headers,
    payload: { confirm: "DELETE", revision },
  });
  assert.equal(del.statusCode, 204);
  assert.equal((await get("/v1/me", token)).statusCode, 401);
});

test("signup accepts omitted names and trims before counting Unicode code points", () => {
  const credentials = { email: "name@example.com", password: "test password" };
  assert.equal(signUpSchema.parse(credentials).firstName, undefined);
  // The last letter occupies two UTF-16 code units.
  const name = "a".repeat(19) + "𐐀";
  assert.equal(
    signUpSchema.parse({ ...credentials, firstName: `  ${name}  ` }).firstName,
    name,
  );
  for (const firstName of ["", "   ", name + "a", null, 42]) {
    assert.equal(
      signUpSchema.safeParse({ ...credentials, firstName }).success,
      false,
    );
  }
});

test("email accounts, private first name, verified finishes, top 50 and personal rank", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("rank_test");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  await seed(db);
  const login = {
    email: "Player@example.com",
    password: "long local test password",
  };
  const post = (url: string, payload: object, token = "") =>
    app.inject({
      method: "POST",
      url: "/v1/" + url,
      headers: { authorization: "Bearer " + token },
      payload,
    });
  for (const firstName of ["   ", "a".repeat(21)]) {
    const invalid = await post("auth/signup", { ...login, firstName });
    assert.equal(invalid.statusCode, 400);
    assert.equal(invalid.json().field, "firstName");
  }
  const register = await post("auth/signup", {
    ...login,
    firstName: "  Amélie  ",
  });
  assert.equal(register.statusCode, 201);
  const publicName = register.json().name;
  assert.match(publicName, /^[A-Za-z]+ [A-F0-9]{6}$/);
  assert.equal(register.json().firstName, "Amélie");
  assert.equal((await post("auth/signup", login)).statusCode, 409);
  assert.equal(
    (await post("auth/signin", { ...login, password: "wrong password" }))
      .statusCode,
    401,
  );
  const session = (await post("auth/signin", login)).json();
  assert.equal(session.firstName, "Amélie");
  assert.equal(session.name, publicName);
  const get = (url: string) =>
    app.inject({
      method: "GET",
      url: "/v1/" + url,
      headers: { authorization: "Bearer " + session.token },
    });
  const event = {
    key: "classic/0",
    id: crypto.randomUUID(),
    path: [2, 12],
    guided: false,
  };
  assert.equal(
    (
      await post(
        "me/wins",
        { ...event, key: "classic/2", path: [12] },
        session.token,
      )
    ).statusCode,
    422,
  );
  assert.equal(
    (await post("me/wins", { ...event, path: [12] }, session.token)).statusCode,
    422,
  );
  for (let n = 0; n < 2; n++)
    assert.equal(
      (await post("me/wins", event, session.token)).json().score,
      150,
    );
  await post("me/wins", { ...event, id: crypto.randomUUID() }, session.token);
  assert.equal((await get("me/history")).json().total, 2);
  const leaders = await get("leaderboard");
  assert.equal(leaders.json().me.total, 150, leaders.body);
  assert.equal(leaders.json().me.best, 150);
  assert.equal(leaders.json().me.name, publicName);
  assert(!leaders.body.includes("example.com"));
  const anonymous = await app.inject({ method: "GET", url: "/v1/leaderboard" });
  assert.equal(anonymous.statusCode, 200);
  assert.equal(anonymous.json().top[0].name, publicName);
  for (const response of [anonymous, leaders]) {
    assert(!response.body.includes("firstName"));
    assert(!response.body.includes("Amélie"));
  }
  const testUsers = Array.from({ length: 55 }, (_, i) => ({
    _id: "test-" + i,
    account: { name: "Other " + i },
  }));
  await db.collection<any>("players").insertMany(testUsers);
  await db.collection("wins").insertMany(
    testUsers.map(({ _id }) => ({
      id: crypto.randomUUID(),
      key: "classic/4",
      score: 225,
      user: _id,
    })),
  );
  const board = (await get("leaderboard")).json();
  assert.equal(board.top.length, 50);
  assert.equal(board.me.rank, 56);
  assert.equal((await post("auth/signout", {}, session.token)).statusCode, 204);
  assert.equal((await get("me/history")).statusCode, 401);
});

test("registered player keeps all modes, settings, unfinished runs and garden across sign-in and reseeding", async (t) => {
  const mongo = await database();
  const client = await MongoClient.connect(mongo.getUri(), {
    ignoreUndefined: true,
  });
  const db = client.db("persistence");
  const app = api(db);
  t.after(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });
  await seed(db);
  const credentials = {
    email: "Keeper@example.org",
    password: "my garden test password",
  };
  const auth = async (route: string, payload: object) =>
    app.inject({ method: "POST", url: "/v1/auth/" + route, payload });
  const signup = await auth("signup", credentials);
  assert.equal(signup.statusCode, 201);
  assert.equal(signup.json().firstName, undefined);
  const token = signup.json().token;
  const headers = { authorization: "Bearer " + token };
  let save: Save = initial;
  for (const p of [
    ...campaign.slice(0, 5),
    ...weekDays(0),
    puzzle("weekly", 0),
    puzzle("secret", 0),
    trails[0],
    puzzle("endless", 9),
  ])
    save = solve(save, p);
  save = update(
    {
      ...save,
      current: campaign[5],
      night: true,
      sound: false,
      pip: false,
      vibrate: true,
    },
    { guided: true, path: [solver()(campaign[5].board).next] },
  );
  const saved = await app.inject({
    method: "PUT",
    url: "/v1/me",
    headers,
    payload: { revision: 0, save },
  });
  assert.equal(saved.statusCode, 200, saved.body);
  const cross = await app.inject({
    method: "POST",
    url: "/v1/me/actions",
    headers,
    payload: { revision: 1, action: { type: "cross", first: 0, second: 1 } },
  });
  assert.equal(cross.statusCode, 200);
  const stored = await players(db).findOne({
    "account.email": credentials.email.toLowerCase(),
  });
  assert.ok(stored && "account" in stored);
  assert.equal(JSON.stringify(stored).includes(credentials.password), false);
  assert.equal(stored.save.crosses.length, 1);
  assert.equal(
    (await app.inject({ method: "POST", url: "/v1/auth/signout", headers }))
      .statusCode,
    204,
  );
  await seed(db);
  const login = await auth("signin", credentials);
  assert.equal(login.statusCode, 200);
  assert.equal(login.json().firstName, undefined);
  assert.equal(login.json().revision, 2);
  assert.deepEqual(login.json().save, cross.json().save);
  assert.equal(login.json().account, undefined);
  assert.equal(login.json().hash, undefined);
  assert.equal(
    (await app.inject({ method: "GET", url: "/v1/me", headers })).statusCode,
    401,
  );
});
