import test from "node:test";
import assert from "node:assert/strict";
import { companionFor, companions } from "../src/content/companions";
import { parseSave } from "../src/progress/files";
import { initial, update } from "../src/progress/game";

test("each companion survives a win and backup restore while hidden", () => {
  assert.equal(new Set(companions.map((c) => c.id)).size, companions.length);
  for (const companion of companions) {
    const save = update(
      { ...initial, pip: false, companion: companion.id },
      { path: [2, 12], guided: false },
    );
    const restored = parseSave(JSON.stringify(save));
    assert.deepEqual(restored.order, [0]);
    assert.equal(restored.pip, false);
    assert.equal(restored.companion, companion.id);
    assert.deepEqual(companionFor(restored.companion), companion);
  }
});

test("older saves default to Pip and preserve visibility and progress", () => {
  for (const pip of [true, false]) {
    const raw = JSON.stringify({ ...initial, pip, companion: undefined });
    const restored = parseSave(raw);
    assert.equal(restored.pip, pip);
    assert.equal(companionFor(restored.companion).id, "pip");
  }
  const migrated = parseSave(
    JSON.stringify({ bloomLake1: { order: [1], garden: { 1: {} } } }),
  );
  assert.deepEqual(migrated.order, [0]);
  assert.equal(companionFor(migrated.companion).id, "pip");
});

test("invalid companion selections reject an otherwise valid backup", () => {
  for (const companion of ["unknown", "Pip", "", null, false, 0, ["pip"], {}]) {
    assert.throws(
      () => parseSave(JSON.stringify({ ...initial, companion })),
      /Unsupported or damaged backup/,
      JSON.stringify(companion),
    );
  }
});
