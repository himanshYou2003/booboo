import test from "node:test";
import assert from "node:assert/strict";
import { MergeQueue } from "../src/features/gameplay/components/mergeQueue";
import { matches, move, won } from "../src/engine/puzzle";
import { campaign } from "../src/content/catalog";

test("A new landing can be selected before the first merge renders", () => {
  // A1 and C1 meet on B1, then B1 pairs with D1 for a new merge on C1.
  const board = 0b1101;
  const q = new MergeQueue(board);
  assert.equal(matches(board, 2), 0);
  assert.equal(q.enqueue(1), 1);
  q.enqueue(1); // Duplicate press.
  q.enqueue(2);
  assert.equal(q.reconcile(move(board, 1)), 2);
  assert.equal(q.reconcile(1 << 2), undefined);
});

test("An uninterrupted burst wins Classic 24, but a restart cancels it", () => {
  const { board } = campaign[23];
  const q = new MergeQueue(board);
  const route = [7, 12, 17, 13];
  assert.deepEqual(
    route.map((c) => q.enqueue(c)),
    [7, undefined, undefined, undefined],
  );
  assert.equal(q.reconcile(board), undefined);
  let state = board;
  let next = route.map((c) => q.enqueue(c))[0];
  for (const c of route) {
    assert.equal(next, c);
    state = move(state, c);
    next = q.reconcile(state);
  }
  assert.equal(next, undefined);
  assert.ok(won(state));
});
