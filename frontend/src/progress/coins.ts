import { fromKey } from "./files";
import { ribbonScore } from "./formatScore";
import { shortestMoves } from "./score";
import { peakMerge } from "../engine/fusion";
import type { RecordEntry, Save } from "./game";
import type { Mode, Puzzle } from "../content/catalog";
import { companions, type CompanionId } from "../content/companions";
import {
  companionItemId,
  companionPowers,
  freeCompanions,
  isItemUnlocked,
  marketById,
  type CompanionPowerKind,
} from "../content/market";

type RecordFacts = {
  key: string;
  mode: Mode;
  perfect: boolean;
  hasBigFusion: boolean;
  extraVariants: number;
};

// Cache per-record facts by RecordEntry reference (WeakMap) so large
// multi-year saves recompute in O(1) for unchanged records.
const factsCache = new WeakMap<RecordEntry, RecordFacts>();

function recordFacts(key: string, entry: RecordEntry): RecordFacts | undefined {
  const cached = factsCache.get(entry);
  if (cached && cached.key === key) return cached;
  let p: Puzzle;
  try {
    p = fromKey(key);
  } catch {
    return undefined;
  }
  const shortest = shortestMoves(p);
  const facts: RecordFacts = {
    key,
    mode: p.mode,
    perfect: entry.best <= shortest,
    hasBigFusion:
      p.mode === "classic" &&
      !!entry.flowers?.some((f) => peakMerge(p.board, f.path) >= 4),
    extraVariants: Math.max(0, (entry.flowers?.length ?? 1) - 1),
  };
  factsCache.set(entry, facts);
  return facts;
}

export type ActiveBonuses = Record<CompanionPowerKind, number> & {
  unlockedCompanions: number;
};

export function activeCompanionBonuses(
  unlocked?: string[],
  grandfathered?: CompanionId,
): ActiveBonuses {
  const bonuses: ActiveBonuses = {
    classic: 0,
    daily: 0,
    endless: 0,
    trail: 0,
    perfect: 0,
    lesson: 0,
    alternate: 0,
    fusion: 0,
    season: 0,
    secret: 0,
    quest: 0,
    shared: 0,
    weekly: 0,
    guardian: 0,
    globalPct: 0,
    unlockedCompanions: 0,
  };
  const set = new Set(unlocked ?? []);
  for (const { id } of companions) {
    const owned =
      freeCompanions.has(id) ||
      set.has(companionItemId(id)) ||
      grandfathered === id;
    if (!owned) continue;
    bonuses.unlockedCompanions++;
    const power = companionPowers[id];
    bonuses[power.kind] += power.amount;
  }
  return bonuses;
}

function factsCoins(facts: RecordFacts, b: ActiveBonuses): number {
  let total = 0;
  switch (facts.mode) {
    case "classic":
      total =
        12 +
        b.classic +
        (facts.perfect ? 8 + b.perfect : 0) +
        (facts.hasBigFusion ? 5 + b.fusion : 0);
      break;
    case "endless":
      total = 10 + b.endless + (facts.perfect ? 5 + b.perfect : 0);
      break;
    case "daily":
      total = 20 + b.daily + (facts.perfect ? 10 + b.perfect : 0);
      break;
    case "weekly":
      total = 75 + b.weekly;
      break;
    case "secret":
      total = 50 + b.secret;
      break;
    case "trail":
      total = 15 + b.trail;
      break;
  }
  total += facts.extraVariants * (12 + b.alternate);
  return total;
}

export function puzzleCoins(
  p: Puzzle,
  entry: RecordEntry,
  bonuses?: ActiveBonuses,
): number {
  const b = bonuses ?? activeCompanionBonuses();
  const facts: RecordFacts = {
    key: p.key,
    mode: p.mode,
    perfect: entry.best <= shortestMoves(p),
    hasBigFusion:
      p.mode === "classic" &&
      !!entry.flowers?.some((f) => peakMerge(p.board, f.path) >= 4),
    extraVariants: Math.max(0, (entry.flowers?.length ?? 1) - 1),
  };
  const raw = factsCoins(facts, b);
  return Math.floor((raw * (100 + b.globalPct)) / 100);
}

export function stageCoins(id: string, bonuses?: ActiveBonuses): number {
  const b = bonuses ?? activeCompanionBonuses();
  if (id.startsWith("lesson-")) return 25 + b.lesson;
  if (/^season-\d+-\d+$/.test(id)) return 30 + b.season;
  if (/^season-\d+$/.test(id)) return 50;
  if (/^guardian-\d+-\d+$/.test(id)) return 40 + b.guardian;
  if (/^guardian-\d+$/.test(id)) return 100;
  return 0;
}

export function earnedCoins(save: Save, unlockedOverride?: string[]): number {
  const unlocked = unlockedOverride ?? save.world?.unlocked;
  const grandfathered =
    unlockedOverride === undefined ? save.companion : undefined;
  const b = activeCompanionBonuses(unlocked, grandfathered);
  let subtotal = 0;
  for (const [key, entry] of Object.entries(save.records)) {
    const facts = recordFacts(key, entry);
    if (facts) subtotal += factsCoins(facts, b);
  }
  const world = save.world;
  if (world) {
    for (const id of world.stages ?? []) subtotal += stageCoins(id, b);
    subtotal += (world.rewards?.length ?? 0) * (50 + b.quest);
    if ((world.peak ?? 0) >= 10) subtotal += 150;
    subtotal += (world.shared?.length ?? 0) * (25 + b.shared);
  }
  return Math.floor((subtotal * (100 + b.globalPct)) / 100);
}

export function spentCoins(unlocked?: string[]): number {
  if (!unlocked?.length) return 0;
  let total = 0;
  const seen = new Set<string>();
  for (const id of unlocked) {
    if (seen.has(id)) continue;
    seen.add(id);
    total += marketById[id]?.price ?? 0;
  }
  return total;
}

export function coinBalance(save: Save): number {
  return Math.max(0, earnedCoins(save) - spentCoins(save.world?.unlocked));
}

// Verify that every purchase in `unlocked` was affordable using only powers
// unlocked prior to that purchase, preventing circular self-funding exploits.
export function canAffordUnlocks(save: Save, unlocked: string[]): boolean {
  if (!unlocked.length) return true;
  let spent = 0;
  for (let i = 0; i < unlocked.length; i++) {
    const item = marketById[unlocked[i]];
    if (!item) return false;
    const earnedBefore = earnedCoins(save, unlocked.slice(0, i));
    if (earnedBefore - spent < item.price) return false;
    spent += item.price;
  }
  return true;
}

// Compact UI-friendly coin formatter for K / M / B / T / Q balances.
export function formatCoins(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  const whole = Math.floor(value);
  if (whole >= 1e18) return "999Q+";
  if (!Number.isSafeInteger(whole)) return "9Q+";
  return ribbonScore(whole);
}

export function buyMarketItem(save: Save, itemId: string): Save {
  const item = marketById[itemId];
  if (!item) throw Error("Unknown market item");
  if (isItemUnlocked(save, itemId)) return save;
  const balance = coinBalance(save);
  if (balance < item.price) throw Error("Not enough Bloom Coins");
  const unlocked = [...(save.world?.unlocked ?? []), itemId];
  return {
    ...save,
    world: {
      ...save.world,
      unlocked,
    },
  };
}

// During multi-device merge, if two offline devices spent the same coins on
// different items, keep the deterministic sequential subset that fits budget.
export function trimUnlockedToBudget(save: Save): Save {
  const unlocked = save.world?.unlocked;
  if (!unlocked?.length) return save;
  if (canAffordUnlocks(save, unlocked)) return save;
  let spent = 0;
  const kept: string[] = [];
  for (const id of unlocked) {
    const price = marketById[id]?.price ?? 0;
    const earnedBefore = earnedCoins(save, kept);
    if (price > 0 && earnedBefore - spent >= price) {
      kept.push(id);
      spent += price;
    }
  }
  return {
    ...save,
    world: {
      ...save.world,
      unlocked: kept,
    },
  };
}

export type CoinBreakdown = {
  base: number;
  perfect: number;
  fusion: number;
  alternate: number;
  companionBonus: number;
  total: number;
};

export function puzzleCoinBreakdown(
  p: Puzzle,
  entry: RecordEntry,
  save?: Save,
): CoinBreakdown {
  const shortest = shortestMoves(p);
  const perfect = entry.best <= shortest;
  const extraVariants = Math.max(0, (entry.flowers?.length ?? 1) - 1);
  let base = 0;
  let perfectBonus = 0;
  let fusionBonus = 0;
  switch (p.mode) {
    case "classic":
      base = 12;
      perfectBonus = perfect ? 8 : 0;
      fusionBonus = entry.flowers?.some((f) => peakMerge(p.board, f.path) >= 4)
        ? 5
        : 0;
      break;
    case "endless":
      base = 10;
      perfectBonus = perfect ? 5 : 0;
      break;
    case "daily":
      base = 20;
      perfectBonus = perfect ? 10 : 0;
      break;
    case "weekly":
      base = 75;
      break;
    case "secret":
      base = 50;
      break;
    case "trail":
      base = 15;
      break;
  }
  const alternate = extraVariants * 12;
  const baseTotal = base + perfectBonus + fusionBonus + alternate;
  const bonuses = activeCompanionBonuses(
    save?.world?.unlocked,
    save?.companion,
  );
  const total = puzzleCoins(p, entry, bonuses);
  return {
    base,
    perfect: perfectBonus,
    fusion: fusionBonus,
    alternate,
    companionBonus: Math.max(0, total - baseTotal),
    total,
  };
}
