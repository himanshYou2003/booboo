import test from "node:test";
import assert from "node:assert/strict";
import { puzzle, type Puzzle } from "../src/content/catalog";
import { move, solver, won } from "../src/engine/puzzle";
import { fresh, initial, update, type Save } from "../src/progress/game";
import { parseSave } from "../src/progress/files";
import { mergeProgress } from "../src/progress/merge";

function finish(save: Save, current: Puzzle) {
  const run = fresh(save, current);
  const search = solver(current.target);
  let board = current.board;
  while (!won(board, current.target)) {
    const { next } = search(board);
    assert.ok(next >= 0);
    run.path.push(next);
    board = move(board, next);
  }
  return update({ ...save, current }, run);
}

test("merging preserves both collections, planting order, hybrids and settings", () => {
  const plant = (s: Save, i: number) => finish(s, puzzle("classic", i));
  const account = {
    ...[1, 0, 5].reduce(plant, initial),
    crosses: [5, 7],
    night: true,
    companion: "cat" as const,
  };
  const guest = {
    ...finish([0, 1, 2, 3, 4].reduce(plant, initial), puzzle("secret", 0)),
    crosses: [5, 8],
    sound: false,
    companion: "fox" as const,
  };
  const before = JSON.stringify([account, guest]);
  const merged = mergeProgress(account, guest);
  assert.deepEqual(merged.order, [1, 0, 5, 2, 3, 4]);
  assert.deepEqual(merged.crosses, [5, 7, 8]);
  assert.equal(merged.companion, "cat");
  assert.equal(merged.night, true);
  assert.equal(merged.sound, false);
  assert.deepEqual(merged.records["secret/0"], guest.records["secret/0"]);
  assert.deepEqual(mergeProgress(merged, guest), merged);
  assert.equal(JSON.stringify([account, guest]), before);
  assert.deepEqual(
    parseSave(JSON.stringify(merged)).records,
    JSON.parse(JSON.stringify(merged.records)),
  );
});

test("best guest route survives five account variants without duplicating replays", () => {
  const account = [
    [2, 7, 17, 12],
    [2, 10, 6, 14, 18, 12],
    [2, 10, 14, 6, 18, 12],
    [2, 10, 14, 8, 16, 12],
    [2, 10, 14, 12],
  ].reduce((save, path) => update(save, { path, guided: false }), initial);
  const guest = finish(initial, initial.current);
  const combined = mergeProgress(account, guest);
  const record = combined.records["classic/0"];
  assert.equal(record.best, 2);
  assert.equal(record.flowers.length, 5);
  assert.equal(record.flowers[0], account.records["classic/0"].flowers[0]);
  assert.ok(record.flowers.some((b) => b.path.length === 2));
  assert.deepEqual(mergeProgress(combined, guest), combined);
  assert.deepEqual(mergeProgress(combined, account), combined);
});

test("unfinished runs remain available and an empty guest cannot replace account progress", () => {
  const account = update(initial, { path: [2], guided: false });
  const guest = update(initial, { path: [2, 7], guided: true });
  const extra = puzzle("daily", 0);
  const local = update(
    { ...guest, current: extra },
    { path: [solver()(extra.board).next], guided: false },
  );
  const merged = mergeProgress(account, local);
  assert.deepEqual(merged.runs, local.runs);
  assert.equal(merged.current.key, extra.key);
  assert.deepEqual(mergeProgress(merged, initial), merged);
  assert.deepEqual(mergeProgress(initial, local), local);
});

test("an oversized garden fails instead of silently dropping crosses", () => {
  const save = finish(finish(initial, initial.current), puzzle("classic", 1));
  assert.throws(
    () =>
      mergeProgress(
        { ...save, crosses: Array.from({ length: 10000 }, (_, n) => n) },
        { ...save, crosses: [10000] },
      ),
    /10,000/,
  );
});
