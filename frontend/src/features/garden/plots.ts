import { campaign } from "../../content/catalog";
import type { Save } from "../../progress/game";
import {
  lastLevel,
  levelKey,
  levelNumber,
  perSection,
  sectionOf,
  sectionStart,
} from "../levelMap/utils/trail";

export function initialPage(save: Save) {
  const p = save.current;
  if (p.mode === "classic" || p.mode === "endless")
    return sectionOf(levelNumber(p));
  if (p.mode === "secret") return p.i;
  return sectionOf((save.order.at(-1) ?? 0) + 1);
}

// Read only the visible slots. Generating Endless boards is deferred until play.
export function gardenPlots(save: Save, page: number) {
  const first = sectionStart(page);
  return Array.from(
    { length: Math.min(perSection, lastLevel - first + 1) },
    (_, i) => {
      const level = first + i,
        key = levelKey(level);
      return {
        level,
        key,
        planted: !!save.records[key],
        started: !!save.runs[key]?.path.length,
      };
    },
  );
}

// Secret puzzles still derive their parents from Classic completion order.
export function secretUnlocked(page: number, count: number) {
  return (
    sectionStart(page) <= campaign.length &&
    count >= (page === 0 ? 5 : sectionStart(page) + perSection - 1)
  );
}

export function playbackSlots(
  save: Save,
  plots: ReturnType<typeof gardenPlots>,
) {
  const slots = plots.flatMap((plot, i) => (plot.planted ? [i] : []));
  if (plots[0]?.level <= campaign.length) {
    const rank = (i: number) => save.order.indexOf(plots[i].level - 1);
    slots.sort((a, b) => rank(a) - rank(b));
  }
  return slots;
}
