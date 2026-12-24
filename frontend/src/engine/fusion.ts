import { matches, move, points } from "./puzzle";
export const fusions = [
  "Bloom",
  "Super Bloom",
  "Mega Bloom",
  "Miracle Bloom",
  "Legendary Bloom",
];
export function fusionIndex(count: number) {
  return Math.max(0, Math.min(4, Math.floor(count / 2) - 1));
}
export function peakMerge(board: number, path: number[]) {
  let peak = 0;
  for (const c of path) {
    peak = Math.max(peak, points(matches(board, c)).length);
    board = move(board, c);
  }
  return peak;
}
export function variety(seed: number) {
  return ((seed >>> 5) % 8) * 8 + (seed % 8);
}
