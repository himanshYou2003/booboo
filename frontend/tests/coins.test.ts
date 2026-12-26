import { test } from "node:test";
import assert from "node:assert/strict";
import {
  campaign,
  puzzle,
  trails,
  weekDays,
  type Puzzle,
} from "../src/content/catalog";
import { fresh, initial, update, type Save } from "../src/progress/game";
import { move, solver } from "../src/engine/puzzle";
import {
  activeCompanionBonuses,
  buyMarketItem,
  canAffordUnlocks,
  coinBalance,
  earnedCoins,
  formatCoins,
  puzzleCoinBreakdown,
  spentCoins,
} from "../src/progress/coins";
import {
  collectorRank,
  companionItemId,
  companionPowers,
  freeCompanions,
  isCompanionUnlocked,
  isItemUnlocked,
  marketById,
  marketCatalog,
} from "../src/content/market";
import { mergeProgress } from "../src/progress/merge";

function solve(s: Save, p: Puzzle): Save {
  const run = fresh(s, p);
  const search = solver(p.target);
  let board = p.board;
  while (search(board).ways && search(board).next !== -1) {
    const c = search(board).next;
    run.path.push(c);
    board = move(board, c);
  }
  return update({ ...s, current: p }, run);
}

test("deterministic coin earning covers all puzzle modes, bonuses and world milestones", () => {
  let s = initial;
  assert.equal(earnedCoins(s), 0);
  assert.equal(coinBalance(s), 0);

  // Classic Level 1 shortest route (2 moves, 6-flower fusion => 12 + 8 + 5 + 1 Pip starter = 26 coins)
  s = solve(s, campaign[0]);
  const breakdown = puzzleCoinBreakdown(campaign[0], s.records["classic/0"], s);
  assert.equal(breakdown.base, 12);
  assert.equal(breakdown.perfect, 8);
  assert.equal(breakdown.fusion, 5);
  assert.equal(breakdown.companionBonus, 1);
  assert.equal(breakdown.total, 26);
  assert.equal(earnedCoins(s), 26);

  // Daily Seed (20 + 10 + 1 Dot = 31) + Butterfly Trail (15) + Endless (10 + 5 + 1 Oak = 16)
  s = solve(s, puzzle("daily", 0));
  s = solve(s, trails[0]);
  s = solve(s, puzzle("endless", 0));
  assert.equal(earnedCoins(s), 26 + 31 + 15 + 16);

  // Adventure stages, Field Guide reward, Legendary Bloom, Together hybrid
  s = {
    ...s,
    world: {
      ...s.world,
      stages: ["lesson-0", "season-0-0", "season-0", "guardian-25-0", "guardian-25"],
      rewards: ["swift"],
      peak: 10,
      shared: [{ seed: 123, date: "2026-12-24T00:00:00.000Z" }],
    },
  };
  assert.equal(
    earnedCoins(s),
    88 + 25 + 30 + 50 + 40 + 100 + 50 + 150 + 25,
  );
  assert.equal(collectorRank(earnedCoins(s)).title, "Sprout Saver");
});

test("starter companions are free, purchases unlock passive powers, and prices scale by power tier", () => {
  for (const id of freeCompanions) {
    assert.equal(isCompanionUnlocked(initial, id), true);
  }
  assert.equal(isCompanionUnlocked(initial, "fox"), false);
  // Grandfather existing companion selected before coin economy existed
  assert.equal(isCompanionUnlocked({ ...initial, companion: "fox" }, "fox"), true);

  // Prices scale strictly by power tier (Meadow < Woodland < Rare < Mythic)
  const companionMarket = marketCatalog.filter((item) => item.category === "companion");
  for (let i = 1; i < companionMarket.length; i++) {
    assert.ok(
      companionMarket[i - 1].price <= companionMarket[i].price,
      `Expected ascending price order at ${companionMarket[i].id}`,
    );
  }
  assert.ok(marketById[companionItemId("cactus")].price < marketById[companionItemId("fox")].price);
  assert.ok(marketById[companionItemId("fox")].price < marketById[companionItemId("owl")].price);
  assert.ok(marketById[companionItemId("owl")].price < marketById[companionItemId("axolotl")].price);
  assert.equal(companionPowers.axolotl.kind, "globalPct");
  assert.equal(companionPowers.axolotl.amount, 12);

  // Insufficient balance throws
  assert.throws(() => buyMarketItem(initial, companionItemId("cactus")));

  // Earn enough for Cactus (450 coins) by solving 20 Classic levels
  let s = initial;
  for (const p of campaign.slice(0, 20)) s = solve(s, p);
  const before = coinBalance(s);
  assert.ok(before >= 450);

  const bought = buyMarketItem(s, companionItemId("cactus"));
  assert.equal(isItemUnlocked(bought, companionItemId("cactus")), true);
  assert.equal(isCompanionUnlocked(bought, "cactus"), true);
  assert.equal(spentCoins(bought.world?.unlocked), 450);
  // Cactus passive power (+2 coins per Classic clear) immediately boosts all 20 Classic clears (+40)
  assert.equal(activeCompanionBonuses(bought.world?.unlocked).classic, 3);
  assert.equal(coinBalance(bought), before - 450 + 40);

  // Buying the same item again is idempotent (never double-charged)
  const again = buyMarketItem(bought, companionItemId("cactus"));
  assert.equal(coinBalance(again), before - 450 + 40);
  assert.equal(again.world?.unlocked?.length, 1);

  // Sequential validation rejects self-bootstrapping an unaffordable Mythic companion
  assert.equal(canAffordUnlocks(s, [companionItemId("axolotl")]), false);

  // All catalog IDs are unique and match backend unlockId regex
  const ids = marketCatalog.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[A-Za-z0-9_-]{1,48}$/);
});

test("multi-device merge trims simultaneous offline double-spend without negative balance", () => {
  // Base save with ~650-750 coins (28 Classic levels) — enough for Cactus (450) OR Peach (650), not both (1100)
  let base = initial;
  for (const p of campaign.slice(0, 28)) base = solve(base, p);
  const earned = earnedCoins(base);
  assert.ok(earned >= 650 && earned < 1100);

  // Device A buys Cactus (450), Device B buys Peach (650) offline
  const deviceA = buyMarketItem(base, companionItemId("cactus"));
  const deviceB = buyMarketItem(base, companionItemId("peach"));

  const merged = mergeProgress(deviceA, deviceB);
  assert.equal(canAffordUnlocks(merged, merged.world?.unlocked ?? []), true);
  assert.ok(coinBalance(merged) >= 0);
  assert.equal(merged.world?.unlocked?.length, 1);
  assert.equal(merged.world?.unlocked?.[0], companionItemId("cactus"));

  // Once more levels are cleared (e.g., 20 more Classic levels + daily week + weekly bloom), both fit
  let rich = base;
  for (const p of campaign.slice(28, 48)) rich = solve(rich, p);
  for (const d of weekDays(0)) rich = solve(rich, d);
  rich = solve(rich, puzzle("weekly", 0));
  const richA = buyMarketItem(rich, companionItemId("cactus"));
  const richB = buyMarketItem(rich, companionItemId("peach"));
  const mergedRich = mergeProgress(richA, richB);
  assert.equal(mergedRich.world?.unlocked?.length, 2);
});

test("formatCoins keeps small values exact and compacts millions, billions and trillions cleanly", () => {
  assert.equal(formatCoins(0), "0");
  assert.equal(formatCoins(-50), "0");
  assert.equal(formatCoins(9999), "9,999");
  assert.equal(formatCoins(10000), "10K");
  assert.equal(formatCoins(12345), "12.3K");
  assert.equal(formatCoins(1_500_000), "1.5M");
  assert.equal(formatCoins(250_000_000), "250M");
  assert.equal(formatCoins(2_350_000_000), "2.4B");
  assert.equal(formatCoins(1_200_000_000_000), "1.2T");
  assert.equal(formatCoins(1e18), "999Q+");
});

