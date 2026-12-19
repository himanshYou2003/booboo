import { campaign, meadow } from "../../../content/catalog";
import type { Save } from "../../../progress/game";
import { levelKey } from "../../../progress/levels";
export {
  canPlay,
  lastLevel,
  levelKey,
  levelNumber,
  openLevel,
  playerLevel,
} from "../../../progress/levels";

export const perSection = 10;
export const sectionOf = (level: number) =>
  Math.floor((level - 1) / perSection);
export const sectionStart = (section: number) => section * perSection + 1;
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
