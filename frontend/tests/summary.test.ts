import test from "node:test";
import assert from "node:assert/strict";
import { initial, update } from "../src/progress/game";
import {
  summarize,
  scoredRecord,
  summaryBatches,
} from "../src/progress/summary";

test("invalid records are excluded from totals and puzzle details", () => {
  const entry = { best: 2, flowers: [] };
  assert.equal(scoredRecord("daily/4294967295", entry), undefined);
  assert.equal(scoredRecord("classic/1000", entry), undefined);
  const total = summarize({
    "classic/0": entry,
    "classic/1000": entry,
    "daily/4294967295": entry,
  });
  assert.equal(total.solved, 1);
  assert.equal(total.classic, 150);
});

test("best is the highest single score across all six modes", () => {
  const summary = summarize({
    "classic/0": { best: 2, flowers: [] },
    "classic/1": { best: 2, flowers: [] },
    "daily/0": { best: 3, flowers: [] },
    "weekly/0": { best: 4, flowers: [] },
    "secret/0": { best: 4, flowers: [] },
    "trail/8/13": { best: 5, flowers: [] },
    "endless/2": { best: 7, flowers: [] },
  });
  assert.equal(summary.solved, 7);
  assert.equal(summary.classic, 300);
  assert.equal(summary.best, 275);
  assert.deepEqual(summary.modes, {
    classic: { solved: 2, points: 300, best: 150 },
    daily: { solved: 1, points: 175, best: 175 },
    weekly: { solved: 1, points: 200, best: 200 },
    secret: { solved: 1, points: 200, best: 200 },
    trail: { solved: 1, points: 225, best: 225 },
    endless: { solved: 1, points: 275, best: 275 },
  });
});

test("replays improve one record and a slower replay preserves the best", () => {
  const slow = { path: [17, 7, 2, 12], guided: false };
  const first = update(initial, slow);
  const before = summarize(first.records);
  assert.equal(before.classic, 130);
  assert.equal(before.perfect, 0);

  const improved = update(first, { path: [2, 12], guided: false });
  const after = summarize(improved.records);
  assert.equal(after.solved, 1);
  assert.equal(after.classic, 150);
  assert.equal(after.best, 150);
  assert.equal(after.perfect, 1);
  assert.deepEqual(summarize(update(improved, slow).records), after);
});

test("perfect counts optimal wins using the trail target", () => {
  // Board 23 takes four moves anywhere but six to finish on cell 18.
  const summary = summarize({
    "classic/23": { best: 4, flowers: [] },
    "trail/23/18": { best: 6, flowers: [] },
    "classic/0": { best: 4, flowers: [] },
  });
  assert.equal(summary.solved, 3);
  assert.equal(summary.perfect, 2);
  assert.equal(summary.modes.trail.best, 250);
});

test("resuming a score scan preserves all validated totals", () => {
  const records = {
    "classic/0": { best: 2, flowers: [] },
    "classic/1000": { best: 2, flowers: [] },
    "endless/2": { best: 7, flowers: [] },
  };
  const scan = summaryBatches(records, 0);
  let step = scan.next();
  assert.equal(step.done, false);
  while (!step.done) step = scan.next();
  assert.deepEqual(step.value, summarize(records));
});

test("the same saved daily result enters and leaves totals at its UTC release boundary", () => {
  const records = { "daily/10": { best: 10, flowers: [] } };
  for (const day of [9, 10, 9]) {
    const scan = summaryBatches(records, Infinity, day).next();
    assert.ok(scan.done);
    assert.equal(scan.value.solved, Number(day === 10));
  }
});
