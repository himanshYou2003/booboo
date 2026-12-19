import test from "node:test";
import assert from "node:assert/strict";
import { campaign } from "../src/content/catalog";
import { resumeUnlocked } from "../src/progress/levels";
import { initial, update } from "../src/progress/game";
import {
  canPlay,
  levelKey,
  levelNumber,
  openLevel,
  sectionOf,
  sectionStart,
  playerLevel,
  progress,
  lastLevel,
} from "../src/features/levelMap/utils/trail";

test("Trail numbers preserve Classic and Endless save keys", () => {
  for (const n of [
    1,
    10,
    11,
    campaign.length,
    campaign.length + 1,
    12345,
    lastLevel,
  ]) {
    const p = openLevel(n);
    assert.equal(p.key, levelKey(n));
    assert.equal(levelNumber(p), n);
    assert.ok(sectionStart(sectionOf(n)) <= n);
  }
  assert.equal(openLevel(campaign.length + 1).key, "endless/0");
  for (const n of [0, -1, 1.5, lastLevel + 1, NaN])
    assert.throws(() => openLevel(n), RangeError);
});

test("Only a win opens the next level, even during a replay", () => {
  const partial = update(initial, { path: [2], guided: false });
  for (const save of [initial, partial]) {
    assert.equal(playerLevel(save), 1);
    assert.equal(canPlay(save, campaign[0]), true);
    assert.equal(canPlay(save, campaign[1]), false);
  }

  const win = update(partial, { path: [2, 12], guided: false });
  const replay = update(win, { path: [2], guided: false });
  for (const save of [win, replay]) {
    assert.equal(progress(save, 0), 1);
    assert.equal(playerLevel(save), 2);
    assert.equal(canPlay(save, campaign[0]), true);
    assert.equal(canPlay(save, campaign[1]), true);
    assert.equal(canPlay(save, campaign[2]), false);
  }
});

test("Restoring a locked run keeps its moves until that level opens", () => {
  const locked = update(
    { ...initial, current: campaign[1] },
    { path: [11], guided: false },
  );
  const restored = resumeUnlocked(locked);
  assert.equal(restored.current.key, "classic/0");
  assert.deepEqual(restored.runs["classic/1"].path, [11]);
  const win = update(restored, { path: [2, 12], guided: false });
  const resumed = resumeUnlocked({ ...win, current: campaign[1] });
  assert.equal(resumed.current.key, "classic/1");
  assert.deepEqual(resumed.runs["classic/1"].path, [11]);
});

const solved = { best: 2, flowers: [] };

test("Old saves can replay isolated wins without opening nearby levels", () => {
  const far = openLevel(12345);
  const save = {
    ...initial,
    current: far,
    order: [2],
    records: { "classic/2": solved, [far.key]: solved },
    runs: { "classic/1": { path: [11], guided: false } },
  };
  assert.equal(playerLevel(save), 1);
  assert.equal(canPlay(save, campaign[1]), false);
  assert.equal(canPlay(save, campaign[2]), true);
  assert.equal(canPlay(save, campaign[3]), false);
  assert.equal(canPlay(save, far), true);
  assert.equal(canPlay(save, openLevel(12346)), false);

  const resumed = { ...save, current: campaign[1] };
  assert.equal(playerLevel(resumed), 1);
  const filled = {
    ...resumed,
    records: { ...save.records, "classic/0": solved, "classic/1": solved },
  };
  assert.equal(playerLevel(filled), 4);
  assert.equal(canPlay(filled, campaign[3]), true);
});

test("The last Classic win opens Endless, which also advances in order", () => {
  const first = openLevel(campaign.length + 1);
  const second = openLevel(campaign.length + 2);
  const third = openLevel(campaign.length + 3);
  const save = {
    ...initial,
    current: first,
    records: Object.fromEntries(
      campaign.slice(0, -1).map((p) => [p.key, solved]),
    ),
    runs: { [first.key]: { path: [], guided: false } },
  };
  assert.equal(playerLevel(save), campaign.length);
  assert.equal(canPlay(save, first), false);
  save.records[levelKey(campaign.length)] = solved;
  assert.equal(playerLevel(save), campaign.length + 1);
  assert.equal(canPlay(save, first), true);
  assert.equal(canPlay(save, second), false);
  save.records[first.key] = solved;
  assert.equal(playerLevel(save), campaign.length + 2);
  assert.equal(canPlay(save, second), true);
  assert.equal(canPlay(save, third), false);
  save.records[third.key] = solved;
  assert.equal(playerLevel(save), campaign.length + 2);
  assert.equal(canPlay(save, third), true);
  save.records[second.key] = solved;
  assert.equal(playerLevel(save), campaign.length + 4);
});
