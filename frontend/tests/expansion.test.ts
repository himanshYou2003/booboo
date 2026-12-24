import assert from "node:assert/strict";
import test from "node:test";
import { campaign, puzzle, type Puzzle } from "../src/content/catalog";
import { seasonFor, seasonalFlowers } from "../src/content/season";
import { variety } from "../src/engine/fusion";
import { move, solver, won } from "../src/engine/puzzle";
import {
  complete,
  guardians,
  seasons,
} from "../src/features/adventure/catalog";
import guide from "../src/features/botany/guide.json";
import { claim, fieldGuide, rewardSeeds } from "../src/features/botany/quests";
import {
  expedition,
  plantPrize,
  rarity,
} from "../src/features/botany/weeklyGoals";
import { inventory, planting } from "../src/features/living/landscape";
import { receiveGifts } from "../src/features/together/rewards";
import { initial, update } from "../src/progress/game";
import { mergeWorld } from "../src/progress/world";

function shortest(p: Puzzle) {
  const solve = solver(p.target);
  let board = p.board;
  const path: number[] = [];
  while (!won(board, p.target)) {
    const { next } = solve(board);
    assert.ok(next >= 0, p.key);
    path.push(next);
    board = move(board, next);
  }
  return { path, guided: false };
}

test("All 64 field guide routes grow their named variety and match the full Classic reference distribution", () => {
  assert.equal(guide.length, 64);
  const counts = Array<number>(64).fill(0);
  for (const current of campaign) {
    const win = update({ ...initial, current }, shortest(current));
    counts[variety(win.records[current.key].flowers[0].seed)]++;
  }
  guide.forEach(({ level, path, count }, i) => {
    const current = campaign[level - 1];
    const save = update({ ...initial, current }, { path, guided: false });
    assert.ok(fieldGuide(save).found.has(i), "Level " + level);
    assert.equal(count, counts[i], "reference count for species " + i);
  });
  assert.equal(new Set(guide.map((_, i) => rarity(i))).size, 6);
});

test("All eight worlds appear over a year while a pinned season survives New Year", () => {
  const dates = Array.from({ length: 12 }, (_, m) => new Date(2027, m, 1));
  assert.equal(new Set(dates.map((d) => seasonFor(undefined, d))).size, 8);
  assert.notEqual(
    seasonFor(undefined, new Date(2026, 11, 31)),
    seasonFor(undefined, dates[0]),
  );
  for (const d of dates) assert.equal(seasonFor(0, d), 0);
});

test("Guardian and seasonal plants require every stage, then stay available across season changes", () => {
  const expected: number[] = [];
  let stages: string[] = [];
  for (const [i, c] of [...seasons, ...guardians].entries()) {
    const seed =
      i < seasons.length
        ? seasonalFlowers[i]
        : guardians[i - seasons.length].seed;
    for (let j = 0; j < c.stages.length; j++) {
      assert.ok(!inventory({ ...initial, world: { stages } }).includes(seed));
      stages = complete(stages, c, j);
    }
    expected.push(seed);
  }
  assert.equal(new Set(expected).size, expected.length);
  assert.deepEqual(
    new Set(inventory({ ...initial, world: { stages, season: 7 } })),
    new Set(expected),
  );
});

test("Archive catch-up earns the weekly prize only after all seven days open and survives replanting", () => {
  let save = initial;
  for (let i = 13; i >= 7; i--) {
    const current = puzzle("daily", i);
    save = update({ ...save, current }, shortest(current));
  }
  assert.ok(expedition(save, 1, 6).every((g) => !g.done));
  assert.equal(expedition(save, 1, 12)[3].done, false);
  assert.ok(expedition(save, 2, 60).every((g) => !g.done));
  const goals = expedition(save, 1, 60);
  assert.ok(goals.every((g) => g.done && !g.owned));
  const seed = goals[3].seed;
  const garden = plantPrize(plantPrize(save, seed), seed);
  assert.deepEqual(garden.world?.treasures, [seed]);
  assert.equal(planting(garden)[0], seed);
  assert.ok(inventory(garden).includes(seed));
  assert.ok(expedition(garden, 1, 600)[3].owned);
});

test("Deduplicated active receipts fit at 64, but an additional live receipt leaves both saves intact", () => {
  const expires = Date.now() + 86400000;
  const invitations = Array.from({ length: 65 }, (_, i) => ({
    token: i.toString(16).padStart(48, "0"),
    expires,
  }));
  const a = { invitations: invitations.slice(0, 64) };
  const b = {
    invitations: [invitations[0], { ...invitations[64], expires: 1 }],
  };
  assert.deepEqual(mergeWorld(a, b)?.invitations, a.invitations);
  const other = { invitations: invitations.slice(64) };
  const snapshot = JSON.stringify([a, other]);
  assert.throws(() => mergeWorld(a, other), /64/);
  assert.equal(JSON.stringify([a, other]), snapshot);
});

test("Distinct shortest routes, a longer route and a shared hybrid each earn the correct independent quest", () => {
  const one = update(
    { ...initial, current: campaign[23] },
    { path: [7, 12, 17, 13], guided: false },
  );
  const repeat = update(one, { path: [7, 12, 17, 13], guided: false });
  assert.equal(claim(repeat, "twins"), repeat);
  const two = update(repeat, { path: [11, 13, 14, 12], guided: false });
  const twins = claim(two, "twins");
  assert.deepEqual(twins.world?.rewards, ["twins"]);
  assert.equal(claim(twins, "elusive"), twins);
  const longer = update(
    { ...twins, current: campaign[0] },
    { path: [2, 7, 17, 12], guided: false },
  );
  const earned = claim(longer, "elusive");
  assert.equal(claim(earned, "graft"), earned);
  const shared = receiveGifts(earned, [
    { seed: 33, date: "2026-12-20T00:00:00.000Z" },
  ]);
  const garden = claim(shared, "graft");
  assert.deepEqual(garden.world?.rewards, ["twins", "elusive", "graft"]);
  assert.equal(claim(garden, "graft"), garden);
  for (const key of garden.world!.rewards!)
    assert.ok(inventory(garden).includes(rewardSeeds[key]));
});
