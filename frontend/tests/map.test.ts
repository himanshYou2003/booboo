import test from "node:test";
import assert from "node:assert/strict";
import { campaign } from "../src/content/catalog";
import { initial, update } from "../src/progress/game";
import {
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
test("Completed stops advance, unfinished levels resume, and the campaign leads into Endless", () => {
  const win = update(initial, { path: [2, 12], guided: false });
  assert.equal(progress(win, 0), 1);
  assert.equal(playerLevel(win), 2);
  const current = campaign[campaign.length - 1];
  assert.equal(playerLevel({ ...win, current }), campaign.length);
  assert.equal(
    playerLevel({
      ...win,
      current,
      records: { [current.key]: win.records["classic/0"] },
    }),
    campaign.length + 1,
  );
  const far = openLevel(12345);
  assert.equal(playerLevel({ ...win, current: far }), 12345);
  assert.equal(
    playerLevel({
      ...win,
      current: far,
      records: { [far.key]: win.records["classic/0"] },
    }),
    12346,
  );
});
