import { Puzzle } from "../content/catalog";
import { solver } from "../engine/puzzle";
export function score(p: Puzzle, moves: number) {
  const optimal = solver(p.target)(p.board).cost;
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
