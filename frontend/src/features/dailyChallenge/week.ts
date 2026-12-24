import { puzzle, weekDays } from "../../content/catalog";
import { solver } from "../../engine/puzzle";
import type { Save } from "../../progress/game";

// Work is bounded to the selected week, independent of campaign save size.
// Each board gets a fresh solver so search trees can be collected immediately.
export function dailyWeek(week: number, day: number, records: Save["records"]) {
  const days = weekDays(week).map((seed) => {
    const available = seed.i <= day;
    const record = available ? records[seed.key] : undefined;
    const par = available ? solver()(seed.board).cost : undefined;
    return {
      seed,
      available,
      record,
      par,
      perfect: !!record && record.best === par,
    };
  });
  const planted = days.filter((d) => d.record).length;
  const perfect = days.filter((d) => d.perfect).length;
  const today = days.find((d) => d.seed.i === day);
  const catchUp = days.find((d) => d.seed.i < day && !d.record);
  const weekly = planted === 7 ? puzzle("weekly", week) : undefined;
  return { days, planted, perfect, today, catchUp, weekly };
}
