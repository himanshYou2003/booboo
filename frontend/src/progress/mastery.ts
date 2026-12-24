import { campaign, classic } from "../content/catalog";
import type { Save } from "./game";

// A slower replay never takes a gold petal away. No additional save state.
export function meadowMastery(records: Save["records"], section: number) {
  const levels = campaign.slice(section * 10, section * 10 + 10).map((p) => {
    const best = records[p.key]?.best;
    const par = classic[p.i].shortest;
    return { p, par, best, gold: best === par };
  });
  return {
    levels,
    gold: levels.filter((l) => l.gold).length,
    replay: levels.find((l) => l.best !== undefined && !l.gold),
  };
}
