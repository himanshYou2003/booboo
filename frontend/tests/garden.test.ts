import test from "node:test";
import assert from "node:assert/strict";
import { campaign, puzzle } from "../src/content/catalog";
import {
  gardenPlots,
  initialPage,
  playbackSlots,
  secretUnlocked,
} from "../src/features/garden/plots";
import { initial, update } from "../src/progress/game";

const solved = { best: 2, flowers: [] };

test("Classic plots show solved levels by number, with unfinished runs still unplanted", () => {
  const running = update(initial, { path: [2], guided: false });
  const plots = gardenPlots(
    {
      ...running,
      order: [8, 2],
      records: { "classic/8": solved, "classic/2": solved },
      runs: { ...running.runs, "classic/1": { path: [], guided: false } },
    },
    0,
  );
  assert.deepEqual(
    plots.map((p) => p.level),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.deepEqual(
    plots.filter((p) => p.planted).map((p) => p.level),
    [3, 9],
  );
  assert.deepEqual(
    plots.filter((p) => p.started).map((p) => p.level),
    [1],
  );
});

test("levels 120 and 121 now span two Classic pages", () => {
  const save = { ...initial, order: [119], records: { "classic/119": solved } };
  assert.deepEqual(gardenPlots(save, 11).at(-1), {
    level: 120,
    key: "classic/119",
    planted: true,
    started: false,
  });
  assert.deepEqual(gardenPlots(save, 12)[0], {
    level: 121,
    key: "classic/120",
    planted: false,
    started: false,
  });
});

test("level 1000 ends Classic and 1001 starts a separate Endless page", () => {
  const save = { ...initial, order: [999], records: { "classic/999": solved } };
  assert.deepEqual(gardenPlots(save, 99).at(-1), {
    level: 1000,
    key: "classic/999",
    planted: true,
    started: false,
  });
  assert.deepEqual(gardenPlots(save, 100)[0], {
    level: 1001,
    key: "endless/0",
    planted: false,
    started: false,
  });
});

test("distant Endless plots retain their records and stop at the final seed", () => {
  const save = {
    ...initial,
    records: { "endless/11344": solved, "endless/4294967295": solved },
  };
  const far = gardenPlots(save, 1234);
  assert.equal(far.length, 10);
  assert.deepEqual(far[4], {
    level: 12345,
    key: "endless/11344",
    planted: true,
    started: false,
  });
  const last = gardenPlots(save, 429496829);
  assert.equal(last.length, 6);
  assert.deepEqual(gardenPlots(save, 429496830), []);
  assert.deepEqual(last.at(-1), {
    level: 4294968296,
    key: "endless/4294967295",
    planted: true,
    started: false,
  });
});

test("secret puzzles unlock at five wins then each full Classic page", () => {
  for (const [page, wins] of [
    [0, 5],
    [1, 20],
    [11, 120],
    [12, 130],
    [99, 1000],
  ]) {
    assert.equal(secretUnlocked(page, wins - 1), false);
    assert.equal(secretUnlocked(page, wins), true);
  }
  assert.equal(secretUnlocked(100, 1010), false);
});

test("the garden opens on the current level or secret and falls back to the last Classic win", () => {
  assert.equal(initialPage(initial), 0);
  const save = { ...initial, order: [119, 20] };
  assert.equal(initialPage({ ...save, current: campaign[119] }), 11);
  assert.equal(initialPage({ ...save, current: campaign[120] }), 12);
  assert.equal(initialPage({ ...save, current: campaign[999] }), 99);
  assert.equal(initialPage({ ...save, current: puzzle("endless", 0) }), 100);
  assert.equal(initialPage({ ...save, current: puzzle("secret", 99) }), 99);
  assert.equal(initialPage({ ...save, current: puzzle("secret", 3) }), 3);
  assert.equal(initialPage({ ...save, current: puzzle("daily", 0) }), 2);
});

test("playback skips empty slots and keeps Classic planting order", () => {
  const save = {
    ...initial,
    order: [8, 12, 2],
    records: {
      "classic/8": solved,
      "classic/12": solved,
      "classic/2": solved,
      "endless/4": solved,
    },
  };
  assert.deepEqual(playbackSlots(save, gardenPlots(save, 0)), [8, 2]);
  assert.deepEqual(playbackSlots(save, gardenPlots(save, 100)), [4]);
  assert.deepEqual(playbackSlots(save, gardenPlots(save, 101)), []);
});
