import { campaign, meadow, puzzle, Puzzle } from "../../../content/catalog";
import type { Save } from "../../../progress/game";

// The map is one-based. Keep stored Classic and Endless IDs independent.
export const perSection = 10;
export const lastLevel = campaign.length + 2 ** 32;
export const sectionOf = (level: number) =>
  Math.floor((level - 1) / perSection);
export const sectionStart = (section: number) => section * perSection + 1;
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
export function playerLevel(save: Save) {
  const p = save.current;
  if (p.mode === "endless") {
    const n = levelNumber(p);
    return save.records[p.key] && !save.runs[p.key]
      ? Math.min(lastLevel, n + 1)
      : n;
  }
  if (p.mode === "classic" && (save.runs[p.key] || !save.records[p.key]))
    return levelNumber(p);
  if (p.mode === "classic" && p.i === campaign.length - 1)
    return campaign.length + 1;
  const next = campaign.findIndex((q) => !save.records[q.key]);
  if (next < 0) return campaign.length + 1;
  if (p.mode === "classic") {
    const later = campaign.findIndex((q) => q.i > p.i && !save.records[q.key]);
    if (later >= 0) return later + 1;
  }
  return next + 1;
}
export function region(section: number) {
  const first = sectionStart(section);
  return first <= campaign.length
    ? meadow(section)
    : "Endless grove " +
        (section + 1 - Math.ceil(campaign.length / perSection));
}
export function progress(save: Save, section: number) {
  const first = sectionStart(section);
  let count = 0;
  for (let i = 0; i < perSection; i++)
    if (save.records[levelKey(first + i)]) count++;
  return count;
}
