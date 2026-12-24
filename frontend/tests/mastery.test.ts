import test from "node:test";
import assert from "node:assert/strict";
import { classic, meadows } from "../src/content/catalog";
import { meadowMastery } from "../src/progress/mastery";
import { initial, update } from "../src/progress/game";
import { shortestMoves } from "../src/progress/score";

test("A slower finish offers a replay, and later replays preserve the gold petal", () => {
  const slow = { path: [2, 7, 17, 12], guided: false };
  const first = update(initial, slow);
  assert.equal(meadowMastery(first.records, 0).replay?.p.i, 0);
  const best = update(first, { path: [2, 12], guided: false });
  const replay = update(best, slow);
  const progress = meadowMastery(replay.records, 0);
  assert.equal(progress.gold, 1);
  assert.equal(progress.replay, undefined);
  assert.deepEqual(replay.order, [0]);
  assert.equal(shortestMoves({ ...initial.current, board: 1 }), 0);
});

test("Last meadow has ten distinct goals and no Endless entries", () => {
  assert.equal(new Set(meadows).size, 100);
  const records = Object.fromEntries(
    classic
      .slice(-10)
      .map((l, i) => [
        "classic/" + (990 + i),
        { best: l.shortest, flowers: [] },
      ]),
  );
  const progress = meadowMastery(records, 99);
  assert.equal(progress.gold, 10);
  assert.equal(progress.levels[9].p.title, "Level 1000");
  assert.equal(meadowMastery(records, 98).gold, 0);
});
