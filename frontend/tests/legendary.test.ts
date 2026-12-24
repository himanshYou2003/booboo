import assert from "node:assert/strict";
import test from "node:test";
import { campaign, puzzle } from "../src/content/catalog";
import { matches, move, points, solver, won } from "../src/engine/puzzle";
import { legendaryOpening, collectSun } from "../src/engine/legendary";
import { initial, update } from "../src/progress/game";

test("Every Legendary opening restores the canonical ranked puzzle with identical scoring paths and flowers", () => {
  let total = 0;
  for (const current of campaign) {
    const opening = legendaryOpening(current);
    if (!opening) continue;
    total++;
    const { board, centre } = opening;
    assert.equal(points(matches(board, centre)).length, 10);
    assert.equal(move(board, centre), current.board);
    const save = { ...initial, current };
    const bonus = collectSun(save, current, centre);
    assert.equal(collectSun(bonus, current, centre), bonus);
    assert.equal(collectSun(save, current, (centre + 1) % 25), save);
    assert.equal(bonus.world?.peak, 10);
    assert.deepEqual(bonus.runs, {});
    assert.deepEqual(bonus.records, {});
    const search = solver(),
      path: number[] = [];
    let rest = current.board;
    while (!won(rest)) {
      const c = search(rest).next;
      assert.ok(c >= 0);
      path.push(c);
      rest = move(rest, c);
    }
    const run = { path, guided: false };
    assert.deepEqual(update(bonus, run).records, update(save, run).records);
  }
  assert.equal(total, 98);
  assert.equal(legendaryOpening(puzzle("daily", 0)), undefined);
});
