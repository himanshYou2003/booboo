import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/progress/game";
import { invitation } from "../src/features/together/invite";
import { hybrid, melody, receiveGifts } from "../src/features/together/rewards";
test("Invitation receipts preserve garden arrangements and never unlock levels", () => {
  const gift = { seed: hybrid(12, 53), date: new Date().toISOString() };
  const original = { ...initial, world: { slots: [12] } };
  const saved = receiveGifts(original, [gift, gift]);
  assert.deepEqual(saved.world, {
    slots: [12],
    hybrids: [gift.seed],
    shared: [gift],
  });
  assert.strictEqual(saved.records, original.records);
  assert.strictEqual(saved.current, original.current);
  assert.strictEqual(receiveGifts(saved, [gift]), saved);
  const full = {
    ...original,
    world: { hybrids: Array.from({ length: 512 }, (_, i) => i) },
  };
  assert.strictEqual(receiveGifts(full, [gift]), full);
  assert.notEqual(hybrid(1, 1), hybrid(2, 2));
  assert.notDeepEqual(melody(1), melody(2));
  assert.ok(melody(4294967295).every((n) => n >= 0 && n < 25));
});
test("Public challenge id is optional, malformed capabilities never reach the API", () => {
  const base =
    "https://bloom.invalid/?puzzle=classic%2F23&moves=4&seed=75&invite=";
  const id = "b".repeat(48);
  for (const value of [id, "bad", "/foo"]) {
    const entry = invitation(base + value);
    assert.ok(entry?.kind === "puzzle");
    assert.equal(entry.id, value === id ? id : undefined);
  }
});
