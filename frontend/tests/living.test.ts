import test from "node:test";
import assert from "node:assert/strict";
import { initial, update } from "../src/progress/game";
import {
  features,
  planting,
  inventory,
  arrange,
  milestones,
  worlds,
} from "../src/features/living/landscape";

test("Living Garden evolves at planting milestones without requiring signed-in data", () => {
  assert.equal(worlds.length, 8);
  for (const [index, [n]] of milestones.entries()) {
    const state = features({
      ...initial,
      order: Array.from({ length: n }, (_, i) => i),
    });
    assert.equal(state.stage, index + 1);
  }
  const publicVisit = {
    ...initial,
    order: [1, 2, 3],
    world: {
      slots: [0, 4294967295],
      accessory: 3,
      season: 7,
      weather: 29,
      decor: [0, 3],
      rewards: ["combo"],
      stages: ["season-1", "guardian-50"],
    },
  };
  assert.deepEqual(planting(publicVisit), [0, 4294967295]);
  const state = features(publicVisit);
  assert.equal(state.season, 7);
  assert.equal(state.sky, 0);
  assert.deepEqual(state.decor, [true, false, false, false]);
  assert.equal(state.accessory, 0);
  assert.equal(state.claimed, 1);
  assert.equal(state.guardians, 1);
});

test("Default planting follows wins and the editor can swap, replace and use hybrid seeds", () => {
  const save = update(initial, { path: [2, 12], guided: false });
  const seed = save.records["classic/0"].flowers[0].seed;
  assert.deepEqual(planting(save), [seed]);
  assert.deepEqual(
    inventory({ ...save, crosses: [7, 8], world: { hybrids: [8, 9] } }),
    [8, 9, 7, seed],
  );
  const original = [0, 1, 2, 3, 4];
  assert.deepEqual(arrange(original, 0, 3), [3, 1, 2, 0, 4]);
  assert.deepEqual(arrange(original, 0, 7), [7, 1, 2, 3, 4]);
  assert.deepEqual(original, [0, 1, 2, 3, 4]);
  assert.deepEqual(planting({ ...save, world: { slots: [9] } }), [9, seed]);
});

test("Guests can see hybrid gifts before solving any campaign puzzles", () => {
  assert.deepEqual(
    planting({ ...initial, world: { hybrids: [42, 1, 2, 3, 4, 5] } }),
    [42, 1, 2, 3, 4],
  );
});
