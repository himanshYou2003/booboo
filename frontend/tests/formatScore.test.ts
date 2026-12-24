import test from "node:test";
import assert from "node:assert/strict";
import { ribbonScore } from "../src/progress/formatScore";

test("the home ribbon keeps small scores exact and large scores short", () => {
  assert.equal(ribbonScore(0), "0");
  assert.equal(ribbonScore(9999), "9,999");
  assert.equal(ribbonScore(10000), "10K");
  assert.equal(ribbonScore(12345), "12.3K");
  assert.equal(ribbonScore(999499), "999K");
  assert.equal(ribbonScore(999500), "1M");
  assert.equal(ribbonScore(1234567890), "1.2B");
  assert.equal(ribbonScore(3000000000000), "3T");
  assert.equal(ribbonScore(Number.MAX_SAFE_INTEGER), "9Q");
  assert.equal(ribbonScore(Infinity), "—");
});
