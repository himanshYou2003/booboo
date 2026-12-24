import test from "node:test";
import assert from "node:assert/strict";
import {
  type Save,
  type Puzzle,
  fresh,
  initial,
  move,
  puzzle,
  solver,
  update,
  won,
} from "../src/engine/domain";
import { resolve, unlocked, validateSave } from "../src/validators/progress";
import { parseSave } from "../../frontend/src/progress/files";
import { playerLevel } from "../../frontend/src/progress/levels";
import { summarize } from "../../frontend/src/progress/summary";

function finish(save: Save, current: Puzzle) {
  let board = current.board;
  const search = solver(current.target);
  const run = fresh(save, current);
  while (!won(board, current.target)) {
    const { next } = search(board);
    assert.ok(next >= 0, current.key);
    run.path.push(next);
    board = move(board, next);
  }
  return update({ ...save, current }, run);
}

test("Classic progression survives the old boundary and round-trips through both validators", (t) => {
  let save = initial;
  const endless = puzzle("endless", 0);
  const finalGarden = resolve("secret/99");
  for (let i = 0; i < 1000; i++) {
    const level = resolve("classic/" + i);
    assert.equal(playerLevel(save), i + 1);
    unlocked(save, level);
    if (i === 120) {
      // A player from the shorter campaign may have started Endless already.
      const run = { path: [solver()(endless.board).next], guided: false };
      const legacy = update({ ...save, current: endless }, run);
      const restored = validateSave(parseSave(JSON.stringify(legacy)));
      assert.equal(restored.current.key, "classic/120");
      assert.deepEqual(restored.runs[endless.key], run);
      save = restored;
      const replay = validateSave(finish(save, endless));
      unlocked(replay, endless);
      assert.equal(playerLevel(replay), 121);
    }
    if (i === 999) {
      assert.throws(() => unlocked(save, finalGarden), /locked/);
      assert.throws(() => unlocked(save, endless), /current level/);
    }
    save = finish(save, level);
  }
  assert.throws(() => resolve("classic/1000"), /Unknown level/);
  assert.equal(playerLevel(save), 1001);
  unlocked(save, endless);
  unlocked(save, finalGarden);
  save = finish(save, finalGarden);
  const backup = JSON.stringify(save);
  t.diagnostic("Backup size in bytes " + Buffer.byteLength(backup));
  const restored = validateSave(parseSave(backup));
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(backup));
  const totals = summarize(restored.records);
  assert.deepEqual(totals.modes.classic, {
    solved: 1000,
    points: 240000,
    best: 300,
  });
  assert.equal(totals.perfect, 1001);
});

test("World cosmetics survive sync without granting progress or accepting invalid data", () => {
  const world = {
    season: 7,
    weather: 1,
    slots: [0, 4294967295],
    decor: [0],
    nickname: "Mochi",
    accessory: 2,
    stages: ["season-0", "legendary"],
    rewards: ["swift"],
    hybrids: [21],
    invitations: [{ token: "a".repeat(48), expires: Date.now() + 1000 }],
    shared: [{ seed: 21, date: "2026-12-21T00:00:00.000Z" }],
    treasures: [1, 2, 3],
    dusk: true,
    publicGarden: false,
    peak: 10,
    quests: ["swift"],
    tempo: 300,
    duet: true,
    soundtrack: [[0, 24], [12]],
    species: [0, 63],
    alternate: true,
  };
  const save = validateSave({ ...initial, world });
  assert.deepEqual(save.world, world);
  assert.equal(playerLevel(save), 1);
  assert.throws(() => unlocked(save, resolve("classic/1")), /current level/);
  for (const invalid of [
    { score: 999999 },
    { invitations: [{ token: "abc", expires: 1 }] },
    { shared: [{ seed: 21, date: "not a date" }] },
    { nickname: "A\nB" },
    { tempo: 0 },
    { soundtrack: [[25]] },
    { hybrids: Array(513).fill(1) },
  ]) {
    assert.throws(() =>
      validateSave({ ...initial, world: { ...world, ...invalid } }),
    );
  }
});
