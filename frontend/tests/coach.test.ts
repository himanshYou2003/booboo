import test from "node:test";
import assert from "node:assert/strict";
import { createCoach } from "../src/content/coach";
import { campaign, today } from "../src/content/catalog";
import { initial, update } from "../src/progress/game";
import { insight } from "../src/engine/insight";
import { solver } from "../src/engine/puzzle";

test("legal merges on a dead branch never prompt a combo", () => {
  const save = update(
    { ...initial, current: campaign[13] },
    { path: [11], guided: false },
  );
  const coach = createCoach();
  for (let i = 0; i < 12; i++)
    assert.match(coach.line("game", save), /undo|rewind/i);
});

test("equally large merges with unequal outcomes need a warning", () => {
  const tip = insight([campaign[37].board], solver()).tip;
  assert.match(tip, /compare/i);
  assert.doesNotMatch(tip, /keeps the shortest/);
});

test("retries prompt support, but an immediate finish takes priority", () => {
  const coach = createCoach(() => 0);
  const attempt = update(initial, { path: [7], guided: false });
  for (let i = 0; i < 2; i++) {
    coach.observe("game", attempt);
    coach.observe("game", initial);
  }
  assert.equal(coach.line("game", initial), "Tap me for help.");
  const finish = update(initial, { path: [2], guided: false });
  assert.equal(coach.line("game", finish), "One merge away!");
});

test("personal best requires improving an earlier record", () => {
  const coach = createCoach();
  const solved = update(initial, { path: [2, 12], guided: false });
  coach.observe("game", initial);
  coach.observe("win", solved);
  assert.equal(coach.line("win", solved), "2 moves!");
  const key = initial.current.key;
  coach.observe("game", {
    ...solved,
    records: { [key]: { ...solved.records[key], best: 3 } },
  });
  coach.observe("win", solved);
  assert.equal(coach.line("win", solved), "New best!");
});

test("daily advice uses the local date, and rapid taps get a different reply", () => {
  const coach = createCoach(() => 0);
  const now = new Date(2027, 1, 4, 12).getTime();
  const key = "daily/" + today(new Date(now));
  const save = { ...initial, runs: { [key]: { path: [2], guided: false } } };
  assert.equal(coach.line("daily", save, false, now), "Finish today’s?");
  assert.equal(
    coach.line("daily", save, false, now + 86400000),
    "New seed today!",
  );
  const lines = [0, 1000, 2000].map((offset) =>
    coach.line("home", initial, true, now + offset),
  );
  assert.equal(lines[2], "That tickles!");
});
