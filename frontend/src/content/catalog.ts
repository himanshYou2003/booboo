import { endless } from "./endless";
import layouts from "./layouts.json";
import { label } from "../engine/puzzle";
export const { classic, daily, weekly, secret } = layouts;
export const meadows = [
  "Dawn meadow",
  "Honey hollow",
  "Lilac shore",
  "Rosewater cove",
  "Bluebell bank",
  "Starlight field",
  "Peach orchard",
  "Fern glade",
  "Orchid isle",
  "Clover valley",
  "Moon garden",
  "Aurora lake",
  ...[
    "Willow",
    "Iris",
    "Amber",
    "Dahlia",
    "Lotus",
    "Aster",
    "Maple",
    "Jasmine",
    "Velvet",
    "Silver",
    "Star",
  ].flatMap((tree) =>
    [
      "brook",
      "grove",
      "falls",
      "marsh",
      "ridge",
      "haven",
      "bluffs",
      "summit",
    ].map((land) => tree + " " + land),
  ),
];
export const meadow = (i: number) => meadows[i] ?? "Meadow " + (i + 1);
const epoch = Date.UTC(2026, 11, 1);
export const today = (d = new Date()) =>
  Math.floor((d.getTime() - epoch) / 86400000);
// Older clients generated puzzles at local midnight, up to 14 hours early.
// Use this grace window only to preserve dormant progress in old snapshots.
export const lastStoredDay = () => today(new Date(Date.now() + 14 * 3600000));
export function released(key: string, day: number) {
  if (key.startsWith("daily/")) return Number(key.slice(6)) <= day;
  if (key.startsWith("weekly/")) return Number(key.slice(7)) * 7 + 6 <= day;
  return true;
}
export const date = (i: number) =>
  new Date(epoch + i * 86400000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export type Mode =
  "classic" | "daily" | "weekly" | "secret" | "trail" | "endless";
export function puzzle(mode: Mode, i: number, target?: number) {
  const key = [mode, i, target].filter((v) => v !== undefined).join("/");
  switch (mode) {
    case "endless":
      return {
        mode,
        key,
        i,
        target,
        board: endless(i),
        title: "Endless " + (i + 1),
      };
    case "daily":
      return {
        mode,
        key,
        i,
        target,
        board: daily[i % daily.length],
        title: date(i),
      };
    case "weekly":
      return {
        mode,
        key,
        i,
        target,
        board: weekly[i % weekly.length],
        title: "Weekly Bloom " + (i + 1),
      };
    case "secret":
      return {
        mode,
        key,
        i,
        target,
        board: secret[i],
        title: "Secret Garden " + (i + 1),
      };
    default:
      return {
        mode,
        key,
        i,
        target,
        board: classic[i].board,
        title:
          "Level " +
          (i + 1) +
          (target === undefined ? "" : " · " + label(target)),
      };
  }
}
export type Puzzle = ReturnType<typeof puzzle>;
export const campaign = classic.map((_, i) => puzzle("classic", i));
export const trails = classic.flatMap(({ targets }, i) =>
  targets.length > 1 ? targets.map((t) => puzzle("trail", i, t)) : [],
);
export const masterpiece = campaign.filter((p) => classic[p.i].multiple);
export const weekDays = (week: number) =>
  Array.from({ length: 7 }, (_, i) => puzzle("daily", 7 * week + i));
