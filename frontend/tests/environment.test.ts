import { test } from "node:test";
import assert from "node:assert/strict";
const appConfig = require("../app.config.js");
test("Expo release exports require an HTTPS API base address", (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  const config = { name: "BLOOM" };
  process.env = { NODE_ENV: "development" };
  assert.equal(appConfig({ config }), config);
  process.env.NODE_ENV = "production";
  for (const value of [
    "",
    "http://api.example",
    "https://localhost:4000",
    "https://api.example/v1",
    "https://user:pass@api.example",
  ]) {
    process.env.EXPO_PUBLIC_API_URL = value;
    assert.throws(() => appConfig({ config }), /EXPO_PUBLIC_API_URL/);
  }
  process.env.EXPO_PUBLIC_API_URL = "https://api.example";
  assert.equal(appConfig({ config }), config);
  process.env.EXPO_PUBLIC_SHARE_URL = "http://play.example";
  assert.throws(() => appConfig({ config }), /EXPO_PUBLIC_SHARE_URL/);
});
