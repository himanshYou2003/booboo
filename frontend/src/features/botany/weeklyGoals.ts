import { puzzle, today } from "../../content/catalog";
import type { Save } from "../../progress/game";
import { shortestMoves } from "../../progress/score";
import { variety } from "../../engine/fusion";
import guide from "./guide.json";

export function rarity(i: number) {
  const count = guide[i].count;
  return count <= 7
    ? 5
    : count <= 10
      ? 4
      : count <= 12
        ? 3
        : count <= 14
          ? 2
          : count <= 17
            ? 1
            : 0;
}
// The archive is the source of truth. A missed week never forfeits a prize.
export function expedition(save: Save, week: number, day = today()) {
  const entries = Array.from({ length: 7 }, (_, i) => {
    const p = puzzle("daily", week * 7 + i);
    const record = save.records[p.key];
    return { p, record, open: p.i <= day };
  });
  const played = entries.filter((e) => e.open && e.record);
  const aims = [
    ["Solve a Daily Seed", played.length > 0],
    [
      "Find a shortest daily route",
      played.some(({ p, record }) => record!.best === shortestMoves(p)),
    ],
    [
      "Grow three different daily flowers",
      new Set(
        played.flatMap(({ record }) =>
          record!.flowers.map((b) => variety(b.seed)),
        ),
      ).size >= 3,
    ],
    ["Complete the weekly bouquet", played.length === 7],
  ] as const;
  return aims.map(([goal, done], i) => {
    const n = (week * 4 + i) % 64;
    const seed = 0x90000 + (n >> 3) * 32 + (n % 8) + (n % 8) * 4096;
    return { goal, done, seed, owned: !!save.world?.treasures?.includes(seed) };
  });
}
export function plantPrize(save: Save, seed: number): Save {
  const treasures = [...new Set([...(save.world?.treasures ?? []), seed])];
  if (treasures.length > 256) return save;
  return {
    ...save,
    world: {
      ...save.world,
      treasures,
      slots: [
        seed,
        ...(save.world?.slots ?? []).filter((s) => s !== seed),
      ].slice(0, 5),
    },
  };
}
