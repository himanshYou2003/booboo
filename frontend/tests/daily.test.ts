import test from "node:test";
import assert from "node:assert/strict";
import { dailyWeek } from "../src/features/dailyChallenge/week";
import { puzzle } from "../src/content/catalog";
import { initial, update, fresh } from "../src/progress/game";
import { solver, move, won } from "../src/engine/puzzle";

test("Daily Seed catch-up ignores future levels and skips planted days", () => {
  assert.equal(dailyWeek(0, -1, {}).catchUp, undefined);
  const records = {
    "daily/0": { best: 7, flowers: [] },
    "daily/4": { best: 7, flowers: [] },
  };
  const week = dailyWeek(0, 2, records);
  assert.equal(week.planted, 1);
  assert.equal(week.catchUp?.seed.key, "daily/1");
  assert.equal(week.today?.seed.key, "daily/2");
  assert.equal(week.days[4].record, undefined);
  assert.equal(week.days[4].par, undefined);
  assert.equal(week.weekly, undefined);
  assert.equal(dailyWeek(1, 7, records).catchUp, undefined);
});

test("Archived days count toward perfect weeks and supply Weekly Bloom parents", () => {
  let save = initial;
  for (const day of [12, 9, 13, 7, 10, 8, 11]) {
    const current = puzzle("daily", day);
    const search = solver();
    let board = current.board;
    const path: number[] = [];
    while (!won(board)) {
      const next = search(board).next;
      assert.ok(next >= 0);
      path.push(next);
      board = move(board, next);
    }
    save = update({ ...save, current }, { path, guided: true });
  }
  const week = dailyWeek(1, 40, save.records);
  assert.equal(week.perfect, 7);
  assert.equal(week.catchUp, undefined);
  assert.equal(week.today, undefined);
  assert.ok(week.weekly);
  assert.equal(week.weekly.key, "weekly/1");
  assert.equal(fresh(save, week.weekly).parents?.length, 7);
  assert.equal(dailyWeek(1, 12, save.records).weekly, undefined);
  assert.equal(dailyWeek(2, 40, save.records).planted, 0);
});

test("A longer route counts as planted, without awarding a perfect finish", () => {
  const seed = puzzle("daily", 0);
  const week = dailyWeek(0, 0, {
    [seed.key]: { best: solver()(seed.board).cost + 1, flowers: [] },
  });
  assert.equal(week.planted, 1);
  assert.equal(week.perfect, 0);
});
