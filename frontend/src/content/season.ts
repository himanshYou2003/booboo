// Twelve months, eight worlds. A pinned garden never rotates.
export function seasonFor(pinned?: number, date = new Date()) {
  return pinned !== undefined && pinned >= 0 && pinned < 8
    ? pinned
    : [6, 7, 0, 0, 1, 1, 2, 2, 3, 3, 5, 4][date.getMonth()];
}
export const seasonalVisitors = [
  "Suki the blossom moth",
  "Koa the reef ray",
  "Bindi the rain sprite",
  "Russet the leaf lynx",
  "Yuki the snow hare",
  "Tara the lamp spirit",
  "Nova the star whale",
  "Cirro the sky dragon",
] as const;
export const seasonalSpecies = [
  "Blush Sakura",
  "Reef Hibiscus",
  "Rain Fuchsia",
  "Copper Marigold",
  "Snow Anemone",
  "Firewheel",
  "Polar Columbine",
  "Cloud Magnolia",
] as const;
export const seasonalFlowers = [4, 34, 99, 134, 71, 226, 167, 197].map(
  (seed, i) => seed + ((i + 1) << 12),
);

export const seasonalThemes = [
  [2, 7, 12, 16, 18],
  [11, 13, 7, 8, 13, 11],
  [8, 6, 13, 12, 11],
  [14, 12, 6, 11, 10],
  [9, 7, 6, 5, 7],
  [10, 12, 14, 7, 9],
  [5, 6, 7, 14, 12, 10],
  [13, 5, 9, 7, 8, 14],
];
