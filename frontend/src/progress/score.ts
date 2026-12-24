import { classic, type Puzzle } from "../content/catalog";
import { solver } from "../engine/puzzle";
export function shortestMoves(p: Puzzle) {
  const level = classic[p.i];
  if (
    p.mode === "classic" &&
    p.target === undefined &&
    level &&
    level.board === p.board
  )
    return level.shortest;
  return solver(p.target)(p.board).cost;
}
export function score(p: Puzzle, moves: number) {
  const optimal = shortestMoves(p);
  return 100 + 25 * optimal - 10 * (moves - optimal);
}
export type Finish = {
  id: string;
  key: string;
  path: number[];
  guided: boolean;
};
export type Result = Finish & { score: number; title: string; at: string };
export type Standing = {
  name: string;
  rank: number;
  total: number;
  best: number;
  levels: number;
};
