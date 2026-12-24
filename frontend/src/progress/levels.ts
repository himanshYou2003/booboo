import {
  campaign,
  puzzle,
  type Puzzle,
  released,
  today,
} from "../content/catalog";
import type { Save } from "./game";

// The map is one-based. Keep stored Classic and Endless IDs independent.
export const lastLevel = campaign.length + 2 ** 32;
export const levelKey = (level: number) =>
  level <= campaign.length
    ? "classic/" + (level - 1)
    : "endless/" + (level - campaign.length - 1);
export function openLevel(level: number) {
  if (!Number.isInteger(level) || level < 1 || level > lastLevel)
    throw RangeError("Unknown level");
  return campaign[level - 1] ?? puzzle("endless", level - campaign.length - 1);
}
export const levelNumber = (p: Puzzle) =>
  p.i + 1 + (p.mode === "endless" ? campaign.length : 0);

// Only consecutive wins open new levels. Older saves can have gaps and
// unfinished runs anywhere on the map. Never generate boards while scanning.
export function playerLevel({ records }: Save) {
  let level = 1;
  while (level < lastLevel && records[levelKey(level)]) level++;
  return level;
}

export function canPlay(save: Save, p: Puzzle) {
  if (p.mode === "daily" || p.mode === "weekly")
    return released(p.key, today());
  if (p.mode !== "classic" && p.mode !== "endless") return true;
  return !!save.records[p.key] || levelNumber(p) === playerLevel(save);
}

// Retain dormant runs so players can continue them once they reach that stop.
export function resumeUnlocked(save: Save): Save {
  if (canPlay(save, save.current)) return save;
  return { ...save, current: openLevel(playerLevel(save)) };
}
