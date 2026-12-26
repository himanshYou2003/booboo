import { campaign, classic } from "../../content/catalog";
import {
  cells,
  points,
  label,
  move,
  matches,
  solver,
  won,
} from "../../engine/puzzle";
import {
  displaySet,
  goalMatches,
  specimen,
  type Specimen,
  type Goal,
  type Trophy,
  type Proof,
} from "../../engine/trophies";
import type { Save } from "../../progress/game";
import { arrange, planting } from "../living/landscape";

export function goalText(g: Goal) {
  return g.mask !== undefined
    ? points(g.mask).map(label).join(" · ") + " → " + label(g.finish)
    : g.counts.join(" → ") + " at " + label(g.finish);
}
export function trophyTitle(t: Trophy) {
  if (t.level === 42 && t.perfect) {
    const names: Record<string, string> = {
      "2,2,6": "The late burst",
      "4,2,4": "Double tide",
      "2,4,4": "The rising pair",
    };
    return names[t.counts.join()] ?? "Golden Bloom";
  }
  if (t.level === 1) {
    const cells = points(t.mask);
    if (cells.length === 6) return "Six-point burst";
    if (cells.length === 4)
      return cells.every((c) => c % 5 === 2) ? "Vertical line" : "Garden cross";
    return cells[0] === 6 ? "Falling diagonal" : "Rising diagonal";
  }
  if (t.counts.at(-1)! >= 6) return "Celestial Bloom";
  if (t.counts.filter((n) => n >= 4).length >= 2) return "Echo Bloom";
  return t.perfect ? "Golden Bloom" : "Garden Bloom";
}

export const collections = [
  {
    level: 1,
    title: "Five Origins",
    need: 5,
    rule: "Find five final shapes. Put the burst in the centre, diagonals on either side and the two four-flower shapes at the edges.",
  },
  {
    level: 42,
    title: "Three Ways Home",
    need: 3,
    rule: "Finish at C3 in three moves with each of the three merge patterns. Plant the three together.",
  },
  {
    level: 62,
    title: "Five Voices",
    need: 5,
    rule: "Choose five of seven shortest patterns ending at C3. Order the four-flower merge from earliest to latest, or in reverse.",
  },
] as const;

// Enumerate one small board on demand, outside the move handler. Keep no tap lists.
const cache = new Map<number, Goal[]>();
export function goalsFor(level: number): Goal[] {
  const cached = cache.get(level);
  if (cached) return cached;
  const p = campaign[level - 1],
    cost = solver(),
    goals = new Map<string, Goal>();
  function visit(board: number, counts: number[]) {
    for (const c of cells) {
      const mask = matches(board, c);
      if (!mask) continue;
      const next = move(board, c),
        steps = counts.length + 1;
      if (!Number.isFinite(cost(next).cost)) continue;
      if (
        level !== 1 &&
        steps + cost(next).cost !== classic[level - 1].shortest
      )
        continue;
      const seq = [...counts, points(mask).length];
      if (!won(next)) visit(next, seq);
      else if (level === 1)
        goals.set(String(mask), { level, mask, finish: c, counts: [] });
      else if ((level !== 42 && level !== 62) || c === 12)
        goals.set(c + "-" + seq.join(), { level, counts: seq, finish: c });
    }
  }
  visit(p.board, []);
  const result = [...goals.values()];
  if (level === 62)
    result.sort((a, b) => a.counts.indexOf(4) - b.counts.indexOf(4));
  cache.set(level, result);
  return result;
}
export function setLayout(level: number, items: Specimen[]) {
  const earned = goalsFor(level).flatMap(
    (g) => items.find((t) => goalMatches(g, t)) ?? [],
  );
  if (level === 1)
    earned.sort((a, b) => {
      const rank = (t: Trophy) =>
        ({ 6: 0, 2: 1, 4: 2 })[points(t.mask).length] ?? 3;
      return rank(a) - rank(b);
    });
  const ordered =
    level === 62 && earned.length >= 5
      ? [earned[2], earned[1], earned[3], earned[0], earned[4]]
      : earned;
  return displaySet(ordered) ? ordered : undefined;
}
export function display(save: Save, tiles: Specimen[], index?: number): Save {
  const old = planting(save);
  const slots =
    index === undefined
      ? [...new Set([...tiles.map((t) => t.seed), ...old])].slice(0, 5)
      : arrange(old, index, tiles[0].seed);
  const proofs: Proof[] = [];
  const all = [
    ...tiles,
    ...(save.world?.trophies ?? []).flatMap((p) => specimen(p) ?? []),
  ];
  for (const seed of slots) {
    const t = all.find((t) => t.seed === seed);
    if (t && !proofs.some((p) => p.path === t.path))
      proofs.push({ level: t.level, path: t.path });
  }
  return { ...save, world: { ...save.world, slots, trophies: proofs } };
}
