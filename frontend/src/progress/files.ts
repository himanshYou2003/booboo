import { decodeProof, specimen } from "../engine/trophies";
import { companions } from "../content/companions";
import {
  campaign,
  puzzle,
  Mode,
  Puzzle,
  secret,
  today,
  lastStoredDay,
  released,
  weekDays,
  trails,
} from "../content/catalog";
import { cells, points, label, move, solver, won } from "../engine/puzzle";
import { initial, Save, update, Run, reconstruct } from "./game";

import { shortestMoves } from "./score";

const trailIndex = new Map(trails.map((p) => [p.key, p]));
function valid(v: unknown): asserts v {
  if (!v) throw Error("Unsupported or damaged backup. Your game is unchanged.");
}
export function fromKey(key: string, day = today()): Puzzle {
  return parseKey(key, day);
}
function parseKey(key: string, day: number): Puzzle {
  valid(
    typeof key === "string" &&
      /^(classic|trail|daily|weekly|secret|endless)\/(0|[1-9]\d{0,9})(\/\d{1,2})?$/.test(
        key,
      ),
  );
  const [mode, n, target] = key.split("/"),
    i = Number(n);
  valid((mode === "trail") === (target !== undefined) && i <= 4294967295);
  if (mode === "trail") {
    const p = trailIndex.get(key);
    valid(p);
    return p;
  }
  if (mode === "classic") valid(campaign[i]);
  valid(released(key, day));
  if (mode === "secret") valid(secret[i]);
  return puzzle(mode as Mode, i);
}
const seed = (n: number) => Number.isInteger(n) && n >= 0 && n <= 4294967295;
function check(p: Puzzle, s: Save, r?: Run) {
  if (p.mode === "secret") valid(s.order.length >= (p.i ? (p.i + 1) * 10 : 5));
  if (p.mode === "weekly") valid(weekDays(p.i).every((q) => s.records[q.key]));
  if (!r) return;
  valid(
    Array.isArray(r.path) &&
      r.path.length <= 10 &&
      r.path.every((c) => cells.includes(c)) &&
      typeof r.guided === "boolean",
  );
  valid(
    p.mode === "weekly" || p.mode === "secret"
      ? Array.isArray(r.parents) &&
          r.parents.length === points(p.board).length &&
          r.parents.every(seed)
      : r.parents === undefined,
  );
}
export function parseSave(text: string): Save {
  valid(text.length < 2 * 1024 * 1024);
  const data = JSON.parse(text);
  if (data.bloomLake1 || data.bloom2 || data.garden)
    return legacy(
      data.bloomLake1 ?? data.bloom2 ?? data,
      !!data.bloomLake1 || data.version === 1,
    );
  const s: Save = data;
  valid(
    s.version === 1 &&
      (s.companion === undefined ||
        companions.some((c) => c.id === s.companion)) &&
      [s.pip, s.night, s.sound, s.vibrate].every((b) => typeof b === "boolean"),
  );
  valid(
    Array.isArray(s.order) &&
      s.order.every(
        (i) => Number.isInteger(i) && campaign[i] && s.records[campaign[i].key],
      ) &&
      new Set(s.order).size === s.order.length,
  );
  valid(
    s.order.length ===
      Object.keys(s.records).filter((k) => k.startsWith("classic/")).length,
  );
  valid(
    Array.isArray(s.crosses) &&
      s.crosses.every(seed) &&
      (!s.crosses.length || s.order.length >= 2) &&
      (!s.night || s.order.length >= 3),
  );
  const day = lastStoredDay();
  s.current = parseKey(s.current.key, day);
  check(s.current, s);
  valid(
    !Array.isArray(s.records) &&
      !Array.isArray(s.runs) &&
      typeof s.runs === "object" &&
      typeof s.records === "object",
  );
  for (const [key, entry] of Object.entries(s.records)) {
    const p = parseKey(key, day);
    valid(
      Array.isArray(entry.flowers) &&
        entry.flowers.length >= 1 &&
        entry.flowers.length <= 5 &&
        Number.isInteger(entry.best) &&
        entry.best >= shortestMoves(p),
    );
    for (const r of entry.flowers) {
      check(p, s, r);
      const { board, flowers } = reconstruct(p, r);
      valid(
        won(board, p.target) &&
          r.seed === flowers[points(board)[0]] &&
          entry.best <= r.path.length,
      );
    }
  }
  for (const [key, run] of Object.entries(s.runs)) {
    const p = parseKey(key, day);
    valid(run);
    check(p, s, run);
    valid(!won(reconstruct(p, run).board, p.target));
  }
  const {
    trophies = [],
    trophyAlbum = [],
    trophyGoals = [],
    shareTrophies,
  } = s.world ?? {};
  valid(
    Array.isArray(trophies) &&
      trophies.length <= 5 &&
      Array.isArray(trophyAlbum) &&
      trophyAlbum.length <= 12000,
  );
  valid(new Set(trophyAlbum).size === trophyAlbum.length);
  valid(shareTrophies === undefined || typeof shareTrophies === "boolean");
  const seen = new Set<number>();
  for (const proof of trophies) {
    valid(
      proof && Object.keys(proof).every((k) => ["level", "path"].includes(k)),
    );
    const t = specimen(proof);
    valid(t && s.records["classic/" + (t.level - 1)] && !seen.has(t.seed));
    seen.add(t.seed);
  }
  for (const code of trophyAlbum) {
    const p = decodeProof(code);
    valid(p && s.records["classic/" + (p.level - 1)] && specimen(p));
  }
  valid(
    Array.isArray(trophyGoals) &&
      trophyGoals.length <= 25 &&
      trophyGoals.every(
        (g) =>
          g &&
          Object.keys(g).every((k) =>
            ["level", "finish", "counts", "mask"].includes(k),
          ) &&
          Number.isInteger(g.level) &&
          campaign[g.level - 1] &&
          cells.includes(g.finish) &&
          Array.isArray(g.counts) &&
          g.counts.length <= 10 &&
          g.counts.every(
            (n: number) =>
              Number.isInteger(n) && n >= 2 && n <= 24 && n % 2 === 0,
          ) &&
          (g.mask === undefined
            ? g.counts.length > 0
            : Number.isInteger(g.mask) && g.mask > 0 && g.mask < 1 << 25),
      ),
  );
  return s;
}
// The legacy table was 1-based. Some browser exports stored array offsets.
function legacy(data: any, old: boolean) {
  valid(data.garden && Array.isArray(data.order) && data.order.length);
  const zero = data.order.includes(0) || Array.isArray(data.garden);
  let s = { ...initial, sound: data.sound !== false };
  for (const k of data.order) {
    const n = Number(k) + (zero ? 1 : 0);
    valid(Number.isInteger(n) && n > 0 && n <= (old ? 60 : 120));
    const current = campaign[(old && n >= 4 ? 2 * n - 3 : n) - 1];
    const entry = data.garden[k];
    const route = entry?.route ?? entry?.path ?? data.routes?.[k];
    // A planting-order number alone is not evidence of a legacy win.
    valid(
      (entry !== null && typeof entry === "object" && !Array.isArray(entry)) ||
        (Array.isArray(route) && route.length > 0),
    );
    const path: number[] = [];
    if (Array.isArray(route) && route.length)
      for (const c of route)
        path.push(
          typeof c === "number" ? c : cells.findIndex((i) => label(i) === c),
        );
    else {
      const search = solver();
      let board = current.board;
      while (!won(board)) {
        const { next } = search(board);
        valid(next >= 0);
        path.push(next);
        board = move(board, next);
      }
    }
    valid(path.every((c) => cells.includes(c)) && path.length <= 10);
    s = update({ ...s, current }, { path, guided: !route });
    valid(s.records[current.key]);
  }
  return { ...s, night: s.order.length >= 3 && !!data.night };
}
