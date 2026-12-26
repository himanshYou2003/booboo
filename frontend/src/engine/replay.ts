import type { Puzzle } from "../content/catalog";
import type { Run } from "../progress/game";
import { matches, move, points } from "./puzzle";

export const mix = (a: number, b: number) => Math.imul(a ^ b, 16777619) >>> 0;
export function reconstruct(p: Puzzle, run: Run) {
  let board = p.board;
  const states = [board],
    flowers: Record<number, number> = {};
  const salt = Array.from(p.key).reduce((a, c) => mix(a, c.charCodeAt(0)), 7);
  points(board).forEach(
    (pos, i) =>
      (flowers[pos] =
        run.parents?.[i] ??
        (p.key === "classic/0" ? [0, 0, 1, 1, 2, 2, 3][i] : mix(salt, pos))),
  );
  let route = salt;
  for (const c of run.path) {
    const group = points(matches(board, c));
    if (!group.length) throw Error("Invalid saved move");
    route = mix(route, c);
    flowers[c] = group.reduce((seed, pos) => mix(seed, flowers[pos]), route);
    board = move(board, c);
    states.push(board);
  }
  return { board, states, flowers };
}
