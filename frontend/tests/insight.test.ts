import assert from "node:assert/strict";
import test from "node:test";
import { campaign, puzzle, type Puzzle } from "../src/content/catalog";
import { insight } from "../src/engine/insight";
import { solver } from "../src/engine/puzzle";
import { reconstruct } from "../src/progress/game";

function advice(p: Puzzle, path: number[] = []) {
  const { states } = reconstruct(p, { path, guided: false });
  const search = solver(p.target);
  const before = states.map((board) => ({ ...search(board) }));
  Object.freeze(states);
  const result = insight(states, search, p.target);
  assert.deepEqual(states.map(search), before);
  assert.ok(result.tip.trim());
  assert.doesNotMatch(result.tip, /\b[A-E]\s*[1-5]\b/i);
  if (result.kind !== "dead") assert.equal(result.undo, 0);
  return result;
}

test("a stranded Level 2 board needs one undo", () => {
  const result = advice(campaign[1], [11]);
  assert.equal(result.kind, "dead");
  assert.equal(result.undo, 1);
});

test("undo stops at the latest winning branch, even with legal moves left", () => {
  assert.notEqual(advice(campaign[0], [7]).kind, "dead");
  const branch = advice(campaign[0], [7, 11]);
  assert.equal(branch.kind, "dead");
  assert.equal(branch.undo, 1);
  const deeper = advice(campaign[0], [7, 11, 2]);
  assert.equal(deeper.kind, "dead");
  assert.equal(deeper.undo, 2);
  assert.match(deeper.tip, /undo 2\b/i);
});

test("Level 9 can finish in Classic while the butterfly is unreachable", () => {
  const trail = puzzle("trail", 8, 13);
  const start = advice(trail);
  assert.equal(start.kind, "target");
  assert.match(start.tip, /butterfly/i);
  const path = [12, 13, 7, 12];
  assert.equal(advice(campaign[8], path).kind, "finish");
  const missed = advice(trail, path);
  assert.equal(missed.kind, "dead");
  assert.equal(missed.undo, 4);
  assert.equal(advice(puzzle("trail", 8, 18), path).kind, "finish");
});

test("one final merge takes priority over a multi-pair tip", () => {
  assert.equal(advice(campaign[2]).kind, "finish");
  assert.equal(advice(campaign[0], [2]).kind, "finish");
});

test("opening tips distinguish several winning moves, a forced move and a combo", () => {
  assert.equal(advice(campaign[0]).kind, "choice");
  assert.equal(advice(campaign[4]).kind, "normal");
  assert.equal(advice(campaign[5]).kind, "combo");
});
