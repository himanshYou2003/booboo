import { campaign, classic } from "../content/catalog";
import type { Save } from "../progress/game";
import { matches, points, won } from "./puzzle";
import { reconstruct } from "./replay";

export type Proof = { level: number; path: number[] };
export type Goal = {
  level: number;
  finish: number;
  counts: number[];
  mask?: number;
};
export type Trophy = {
  level: number;
  seed: number;
  finish: number;
  counts: number[];
  mask: number;
  perfect: boolean;
};
export type Specimen = Trophy & Proof;
export function trophyFor(level: number, path: number[]): Trophy | undefined {
  const p = campaign[level - 1];
  if (
    !Number.isInteger(level) ||
    !p ||
    !Array.isArray(path) ||
    !path.length ||
    path.length > 10 ||
    !path.every((c) => Number.isInteger(c) && c >= 0 && c < 25)
  )
    return;
  try {
    const { states, flowers, board } = reconstruct(p, { path, guided: false });
    if (!won(board)) return;
    const finish = path[path.length - 1];
    const masks = path.map((c, i) => matches(states[i], c));
    return {
      level,
      seed: flowers[finish],
      finish,
      counts: masks.map((m) => points(m).length),
      mask: masks[masks.length - 1],
      perfect: path.length === classic[level - 1].shortest,
    };
  } catch {
    return;
  }
}

export function decodeProof(code: string): Proof | undefined {
  if (typeof code !== "string" || !/^([1-9]\d{0,3}):[a-y]{1,10}$/.test(code))
    return;
  const [level, letters] = code.split(":");
  if (!campaign[+level - 1]) return;
  return { level: +level, path: [...letters].map((c) => c.charCodeAt(0) - 97) };
}
export const encodeProof = ({ level, path }: Proof) =>
  level + ":" + path.map((c) => String.fromCharCode(c + 97)).join("");
export function goalFor(t: Trophy): Goal {
  const { level, finish } = t;
  return level === 1 || !t.perfect
    ? { level, finish, mask: t.mask, counts: [] }
    : { level, finish, counts: t.counts };
}
export function goalMatches(g: Goal, t: Trophy) {
  return (
    t.level === g.level &&
    t.finish === g.finish &&
    (g.mask !== undefined
      ? g.mask === t.mask
      : g.counts.join() === t.counts.join())
  );
}
export const goalKey = (g: Goal) =>
  [g.level, g.finish, g.mask ?? g.counts.join("-")].join("/");
export function specimen(proof: Proof): Specimen | undefined {
  const trophy = trophyFor(proof.level, proof.path);
  return trophy && { ...trophy, path: proof.path };
}
function fromCodes(codes: string[]) {
  const result: Specimen[] = [];
  for (const code of codes) {
    const proof = decodeProof(code),
      t = proof && specimen(proof);
    if (t) result.push(t);
  }
  return result;
}
// One witness for each final formation and each optimal rhythm. Across
// this edition there are at most 6,862 such objectives including overlaps.
export function archive(items: Specimen[]): string[] {
  const seen = new Set<string>(),
    codes: string[] = [];
  // A stable witness order keeps repeated account merges idempotent.
  for (const t of [...items].sort(
    (a, b) => a.level - b.level || encodeProof(a).localeCompare(encodeProof(b)),
  )) {
    const keys = [t.level + "/" + t.finish + "/m" + t.mask];
    if (t.perfect)
      keys.push(t.level + "/" + t.finish + "/r" + t.counts.join("-"));
    if (keys.some((k) => !seen.has(k))) codes.push(encodeProof(t));
    keys.forEach((k) => seen.add(k));
  }
  return codes;
}
export function rememberWin(save: Save, level: number, path: number[]) {
  const old = save.world?.trophyAlbum ?? [],
    prefix = level + ":";
  const items = fromCodes(old.filter((c) => c.startsWith(prefix)));
  for (const b of save.records[campaign[level - 1].key]?.flowers ?? []) {
    const t = specimen({ level, path: b.path });
    if (t) items.push(t);
  }
  const current = specimen({ level, path });
  if (current) items.push(current);
  return [...old.filter((c) => !c.startsWith(prefix)), ...archive(items)];
}
export function album(save: Save): Specimen[] {
  const all = new Map<string, Specimen>();
  function add(p: Proof) {
    const code = encodeProof(p);
    if (all.has(code)) return;
    const t = specimen(p);
    if (t) all.set(code, t);
  }
  for (const p of save.world?.trophies ?? []) add(p);
  for (const i of [...save.order].reverse()) {
    for (const b of save.records["classic/" + i]?.flowers ?? [])
      add({ level: i + 1, path: b.path });
  }
  for (const code of save.world?.trophyAlbum ?? []) {
    const p = decodeProof(code);
    if (p) add(p);
  }
  return Array.from(all.values());
}
export function pinned(save: Save) {
  const pins = (save.world?.trophies ?? [])
    .map(specimen)
    .filter((t): t is Specimen => !!t);
  return (save.world?.slots ?? [])
    .slice(0, 5)
    .flatMap((seed) => pins.find((t) => t.seed === seed) ?? []);
}

export const plotOrder = [3, 1, 0, 2, 4];
export function displaySet(
  ts: Trophy[],
  slots = ts.map((t) => t.seed),
): string | undefined {
  if (
    ts.length === 5 &&
    ts.every((t) => t.level === 1) &&
    new Set(ts.map((t) => t.mask)).size === 5 &&
    ts[0].counts.at(-1) === 6 &&
    ts[1].counts.at(-1) === 2 &&
    ts[2].counts.at(-1) === 2
  )
    return "Five Origins";
  if (
    ts.length === 5 &&
    ts.every((t) => t.perfect && t.level === 62 && t.finish === 12)
  ) {
    const order = plotOrder.map((i) => ts[i].counts.indexOf(4));
    if (
      order.every((v, i) => !i || v > order[i - 1]) ||
      order.every((v, i) => !i || v < order[i - 1])
    )
      return "Five Voices";
  }
  // The public list omits ordinary flowers. Check the actual plots for gaps.
  const patterns = plotOrder.map((i) =>
    ts
      .find(
        (t) =>
          t.seed === slots[i] && t.perfect && t.level === 42 && t.finish === 12,
      )
      ?.counts.join(),
  );
  for (let i = 0; i <= patterns.length - 3; i++) {
    const row = patterns.slice(i, i + 3);
    if (row.every(Boolean) && new Set(row).size === 3) return "Three Ways Home";
  }
}
