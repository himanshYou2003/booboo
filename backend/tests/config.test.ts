import { test } from "node:test";
import assert from "node:assert/strict";
import { settings } from "../src/config/environment";
import { api } from "../src/api";
import type { Db } from "mongodb";

const production = {
  NODE_ENV: "production",
  MONGO_URI: "mongodb+srv://cluster.example/bloom?retryWrites=true",
  WEB_ORIGINS: "https://play.example/, https://www.play.example",
};
test("development and production binding and validation", () => {
  assert.equal(
    settings({ MONGO_URI: "mongodb://localhost" }).host,
    "127.0.0.1",
  );
  assert.equal(settings(production).host, "0.0.0.0");
  assert.equal(
    settings({ ...production, HOST: "127.0.0.1", PORT: "9000" }).port,
    9000,
  );
  assert.deepEqual(
    settings({ ...production, WEB_ORIGINS: "none" }).origins,
    [],
  );
  for (const invalid of [
    { MONGO_URI: "" },
    { MONGO_URI: "mongodb://localhost/" },
    { PORT: "0" },
    { WEB_ORIGINS: "" },
    { WEB_ORIGINS: "*" },
    { WEB_ORIGINS: "http://localhost:8081" },
    { WEB_ORIGINS: "https://play.example/path" },
  ])
    assert.throws(() => settings({ ...production, ...invalid }));
});
test("only configured web origins receive CORS permission", async (t) => {
  const app = api(
    {
      collection: () => ({ createIndex: async () => "test" }),
    } as unknown as Db,
    settings(production).origins,
  );
  t.after(() => app.close());
  for (const origin of [
    "https://play.example",
    "https://www.play.example",
    "https://elsewhere.example",
    "http://localhost:8081",
  ]) {
    const res = await app.inject({
      method: "OPTIONS",
      url: "/v1/auth/login",
      headers: { origin, "access-control-request-method": "POST" },
    });
    assert.equal(
      res.headers["access-control-allow-origin"],
      origin.endsWith("play.example") ? origin : undefined,
    );
  }
});
