import type { World } from "./world";
import { peakMerge, variety } from "../engine/fusion";
import type { CompanionId } from "../content/companions";
import { matches, move, points, won } from "../engine/puzzle";
import { campaign, Puzzle, weekDays } from "../content/catalog";
export type Run = { path: number[]; guided: boolean; parents?: number[] };
export type Bloom = Run & { seed: number };
export type RecordEntry = { best: number; flowers: Bloom[] };
export type Save = {
  version: 1;
  world?: World;
  current: Puzzle;
  order: number[];
  records: Record<string, RecordEntry>;
  runs: Record<string, Run>;
  sound: boolean;
  night: boolean;
  pip: boolean;
  companion?: CompanionId;
  vibrate: boolean;
  crosses: number[];
};
export const initial: Save = {
  version: 1,
  current: campaign[0],
  order: [],
  records: {},
  runs: {},
  sound: true,
  night: false,
  pip: true,
  vibrate: false,
  crosses: [],
};
export const mix = (a: number, b: number) => Math.imul(a ^ b, 16777619) >>> 0;
export function fresh(save: Save, p: Puzzle): Run {
  const parents =
    p.mode === "weekly"
      ? weekDays(p.i)
      : p.mode === "secret"
        ? save.order
            .slice(p.i * 10, p.i * 10 + (p.i ? 10 : 5))
            .map((i) => campaign[i])
        : undefined;
  return {
    path: [],
    guided: false,
    parents: parents?.map((q) => save.records[q.key].flowers[0].seed),
  };
}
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
export function update(save: Save, run: Run): Save {
  const p = save.current;
  const { board, flowers } = reconstruct(p, run);
  const runs = { ...save.runs, [p.key]: run };
  if (!won(board, p.target)) return { ...save, runs };
  delete runs[p.key];
  const old = save.records[p.key];
  const bloom = { ...run, seed: flowers[points(board)[0]] };
  const entry = {
    best: Math.min(old?.best ?? Infinity, run.path.length),
    flowers: [
      bloom,
      ...(old?.flowers ?? []).filter((b) => b.path.join() !== run.path.join()),
    ].slice(0, 5),
  };
  return {
    ...save,
    runs,
    order: p.mode === "classic" && !old ? [...save.order, p.i] : save.order,
    records: { ...save.records, [p.key]: entry },
    world: {
      ...save.world,
      peak: Math.max(save.world?.peak ?? 0, peakMerge(p.board, run.path)),
      species: [
        ...new Set([...(save.world?.species ?? []), variety(bloom.seed)]),
      ],
      ...(entry.flowers.length > 1 ? { alternate: true } : {}),
    },
  };
}
export function nextClassic(save: Save) {
  const i = save.current.i;
  return (
    [...campaign.slice(i + 1), ...campaign.slice(0, i + 1)].find(
      (p) => !save.records[p.key],
    ) ?? campaign[(i + 1) % campaign.length]
  );
}
