import { boards } from "./boards";
import { rules, type Kind, type Puzzle } from "./rules";

export type Chapter = {
  id: string;
  title: string;
  unlock: number;
  tint: string;
  seed: number;
  stages: Puzzle[];
};

const palette = [
  "#ffd3df",
  "#ffe991",
  "#b2e8da",
  "#ffd29a",
  "#c8e9ff",
  "#ffe4b0",
  "#e0d3ff",
  "#d1ecb1",
];
const blooms = [36, 42, 45, 54, 59, 58, 63, 29];
function chapter(
  id: string,
  title: string,
  theme: number,
  unlock: number,
  ...entries: [Kind, number][]
): Chapter {
  return {
    id,
    title,
    unlock,
    tint: palette[theme],
    seed: blooms[theme],
    stages: entries.map(([kind, i]) => {
      const [flowers, marks] = boards[kind][i];
      return { kind, flowers, marks };
    }),
  };
}

export const lessons = (Object.keys(rules) as Kind[]).map((kind, i) =>
  chapter("magic-" + kind, rules[kind][0], i % 8, 0, [kind, 0]),
);
export const seasons = [
  chapter("season-0", "Cherry Blossom", 0, 0, ["seed", 1], ["butterfly", 1]),
  chapter("season-1", "Tropical Summer", 1, 0, ["wind", 1], ["portal", 1]),
  chapter("season-2", "Monsoon", 2, 0, ["water", 1], ["ice", 1]),
  chapter("season-3", "Autumn Forest", 3, 0, ["stone", 1], ["wind", 2]),
  chapter("season-4", "Winter", 4, 0, ["ice", 2], ["mirror", 1]),
  chapter("season-5", "Festival of Lights", 5, 0, ["rainbow", 1], ["seed", 2]),
  chapter("season-6", "Aurora", 6, 0, ["moon", 1], ["rainbow", 2]),
  chapter("season-7", "Floating Islands", 7, 0, ["portal", 2], ["mirror", 2]),
];
const encounters = [
  chapter(
    "guardian-25",
    "Golden Butterfly",
    1,
    25,
    ["butterfly", 2],
    ["wind", 3],
    ["water", 2],
  ),
  chapter(
    "guardian-50",
    "Sleeping Lotus",
    0,
    50,
    ["seed", 3],
    ["moon", 2],
    ["water", 3],
  ),
  chapter(
    "guardian-100",
    "Ancient Willow",
    7,
    100,
    ["stone", 2],
    ["ice", 3],
    ["seed", 4],
  ),
  chapter(
    "guardian-150",
    "Sunstone Stag",
    3,
    150,
    ["stone", 4],
    ["moon", 4],
    ["rainbow", 4],
  ),
  chapter(
    "guardian-250",
    "Moon Guardian",
    2,
    250,
    ["mirror", 3],
    ["portal", 3],
    ["stone", 3],
  ),
  chapter(
    "guardian-500",
    "Crystal Phoenix",
    4,
    500,
    ["ice", 4],
    ["mirror", 4],
    ["butterfly", 3],
  ),
  chapter(
    "guardian-750",
    "Aurora Spirit",
    6,
    750,
    ["wind", 4],
    ["rainbow", 3],
    ["portal", 4],
  ),
  chapter(
    "guardian-1000",
    "Eternal Bloom",
    5,
    1000,
    ["moon", 3],
    ["butterfly", 4],
    ["water", 4],
  ),
  chapter(
    "guardian-200",
    "Rain Lily",
    2,
    200,
    ["water", 5],
    ["wind", 5],
    ["butterfly", 5],
  ),
  chapter(
    "guardian-300",
    "Frost Iris",
    4,
    300,
    ["seed", 5],
    ["ice", 5],
    ["stone", 5],
  ),
  chapter(
    "guardian-350",
    "Twilight Orchid",
    6,
    350,
    ["mirror", 5],
    ["moon", 5],
    ["portal", 5],
  ),
  chapter(
    "guardian-400",
    "Sunrise Dahlia",
    3,
    400,
    ["rainbow", 5],
    ["water", 6],
    ["wind", 6],
  ),
  chapter(
    "guardian-450",
    "Dewdrop Lotus",
    0,
    450,
    ["butterfly", 6],
    ["seed", 6],
    ["ice", 6],
  ),
  chapter(
    "guardian-550",
    "Cloud Cosmos",
    7,
    550,
    ["stone", 6],
    ["mirror", 6],
    ["moon", 6],
  ),
  chapter(
    "guardian-600",
    "Crimson Poppy",
    3,
    600,
    ["portal", 6],
    ["rainbow", 6],
    ["water", 7],
  ),
  chapter(
    "guardian-650",
    "Misty Starbell",
    2,
    650,
    ["wind", 7],
    ["butterfly", 7],
    ["seed", 7],
  ),
  chapter(
    "guardian-700",
    "Solar Iris",
    1,
    700,
    ["ice", 7],
    ["stone", 7],
    ["mirror", 7],
  ),
  chapter(
    "guardian-800",
    "Pearl Orchid",
    0,
    800,
    ["moon", 7],
    ["portal", 7],
    ["rainbow", 7],
  ),
  chapter(
    "guardian-850",
    "Ember Dahlia",
    5,
    850,
    ["water", 8],
    ["wind", 8],
    ["butterfly", 8],
  ),
  chapter(
    "guardian-900",
    "Starlit Cosmos",
    6,
    900,
    ["seed", 8],
    ["ice", 8],
    ["stone", 8],
  ),
  chapter(
    "guardian-950",
    "Dawn Lotus",
    4,
    950,
    ["mirror", 8],
    ["moon", 8],
    ["portal", 8],
  ),
];

// Seeds are tied to the milestone, so new chapters never change existing prizes.
const flowers: Record<number, number> = {
  25: 226,
  50: 36,
  100: 5,
  150: 70,
  200: 99,
  250: 135,
  300: 195,
  350: 163,
  400: 130,
  450: 37,
  500: 227,
  550: 1,
  600: 64,
  650: 101,
  700: 194,
  750: 229,
  800: 161,
  850: 134,
  900: 7,
  950: 32,
  1000: 252,
};
export const guardians = encounters
  .sort((a, b) => a.unlock - b.unlock)
  .map((chapter) => ({
    ...chapter,
    seed: 65536 + chapter.unlock * 4096 + flowers[chapter.unlock],
  }));
export function guardianRewards(stages: string[] = []) {
  const cleared = new Set(stages);
  return guardians
    .filter((g) => cleared.has(g.id))
    .map(({ unlock: level, title, seed }) => ({ level, title, seed }));
}

export const stageId = (chapter: Chapter, index: number) =>
  chapter.id + "-" + index;
export function complete(ids: string[], chapter: Chapter, index: number) {
  if (!chapter.stages[index]) return ids;
  const next = new Set(ids);
  next.add(stageId(chapter, index));
  if (chapter.stages.every((_, i) => next.has(stageId(chapter, i))))
    next.add(chapter.id);
  return [...next];
}
