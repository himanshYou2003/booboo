import { puzzleKey, uploadedSaveSchema } from "../models";
import {
  campaign,
  canPlay,
  resumeUnlocked,
  secret,
  puzzle,
  weekDays,
  classic,
  Mode,
  Puzzle,
  Run,
  Save,
  points,
  won,
  reconstruct,
  solver,
  cells,
  move,
} from "../engine/domain";

export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function requireValid(
  ok: unknown,
  message = "Invalid progress",
): asserts ok {
  if (!ok) throw new Problem(422, message);
}
export function resolve(id: string) {
  const [mode, num, dot] = puzzleKey.parse(id).split("/");
  const i = +num,
    target = dot === undefined ? undefined : +dot;
  requireValid(
    i <= 4294967295 && (mode === "trail") === (dot !== undefined),
    "Unknown level",
  );
  if (mode === "classic" || mode === "trail")
    requireValid(i < campaign.length, "Unknown level");
  if (mode === "trail")
    requireValid(
      classic[i].targets.length > 1 && classic[i].targets.includes(target!),
      "Invalid target",
    );
  if (mode === "secret") requireValid(i < secret.length, "Unknown meadow");
  if (mode === "daily" || mode === "weekly") {
    // The furthest local calendar is UTC+14. This allows players ahead of server time.
    const latest = Math.floor(
      (Date.now() + 14 * 3600000 - Date.UTC(2026, 11, 1)) / 86400000,
    );
    requireValid((mode === "daily" ? i : i * 7 + 6) <= latest, "Future seed");
  }
  return puzzle(mode as Mode, i, target);
}
export function unlocked(s: Save, p: Puzzle) {
  requireValid(canPlay(s, p), "Finish the current level first");
  checkMode(s, p);
}

function checkMode(s: Save, p: Puzzle) {
  if (p.mode === "weekly")
    requireValid(
      weekDays(p.i).every((d) => s.records[d.key]),
      "Finish the seven daily seeds first",
    );
  if (p.mode === "secret")
    requireValid(
      s.order.length >= (p.i ? (p.i + 1) * 10 : 5),
      "Meadow is locked",
    );
}
function verifyRun(p: Puzzle, r: Run, seed?: number) {
  const parents = p.mode === "secret" || p.mode === "weekly";
  requireValid(
    parents
      ? r.parents?.length === points(p.board).length
      : r.parents === undefined,
    "Invalid parent count",
  );
  let replay;
  try {
    replay = reconstruct(p, r);
  } catch {
    throw new Problem(422, "Illegal merge");
  }
  requireValid(
    won(replay.board, p.target) === (seed !== undefined),
    "Incorrect finish",
  );
  if (seed !== undefined)
    requireValid(
      seed === replay.flowers[points(replay.board)[0]],
      "Incorrect flower",
    );
}
// The best path may have aged out of the five most recent distinct routes.
function attainable(p: Puzzle, length: number) {
  const costs = solver(p.target),
    seen = new Set<string>();
  function visit(board: number, left: number): boolean {
    const id = board + "/" + left;
    if (seen.has(id) || costs(board).cost > left) return false;
    if (!left) return won(board, p.target);
    seen.add(id);
    return cells.some((c) => {
      const b = move(board, c);
      return b !== board && visit(b, left - 1);
    });
  }
  return visit(p.board, length);
}
export function validateSave(raw: unknown): Save {
  const parsed = uploadedSaveSchema.parse(raw);
  const s: Save = { ...parsed, current: resolve(parsed.current.key) };
  const ids = Object.keys(s.records);
  requireValid(
    new Set(s.order).size === s.order.length &&
      s.order.length === ids.filter((id) => id.startsWith("classic/")).length &&
      s.order.every((i) => s.records[campaign[i].key]),
    "Incorrect planting order",
  );
  requireValid(!s.night || s.order.length >= 3, "Moonlight is locked");
  requireValid(!s.crosses.length || s.order.length >= 2, "Crosses are locked");
  requireValid(
    new Set(s.crosses).size === s.crosses.length,
    "Duplicate crosses",
  );
  // Older backups may contain out-of-order wins and dormant runs.
  // Verify every route, then move a locked selection to the first gap.
  checkMode(s, s.current);
  for (const [id, entry] of Object.entries(s.records)) {
    const p = resolve(id);
    checkMode(s, p);
    const paths = new Set<string>();
    for (const b of entry.flowers) {
      verifyRun(p, b, b.seed);
      requireValid(
        entry.best <= b.path.length && !paths.has(b.path.join()),
        "Invalid variant or score",
      );
      paths.add(b.path.join());
    }
    if (!entry.flowers.some((b) => b.path.length === entry.best))
      requireValid(attainable(p, entry.best), "Impossible score");
  }
  for (const [id, r] of Object.entries(s.runs)) {
    const p = resolve(id);
    checkMode(s, p);
    verifyRun(p, r);
  }
  return resumeUnlocked(s);
}
