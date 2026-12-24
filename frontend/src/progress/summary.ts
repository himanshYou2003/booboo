import { released, today } from "../content/catalog";
import type { Mode, Puzzle } from "../content/catalog";
import { fromKey } from "./files";
import type { RecordEntry, Save } from "./game";
import { score } from "./score";

type ModeStats = { solved: number; points: number; best: number };
type Scored = {
  key: string;
  moves: number;
  mode: Mode;
  points: number;
  puzzle: Puzzle;
};

// Wins replace just one record. Keep no search trees alive between calls.
const scores = new WeakMap<RecordEntry, Scored>();

export function scoredRecord(key: string, entry: RecordEntry, day = today()) {
  if (!released(key, day)) return;
  if (!Number.isInteger(entry?.best) || entry.best < 1 || entry.best > 10)
    return;
  const cached = scores.get(entry);
  if (cached?.key === key && cached.moves === entry.best) return cached;
  let p;
  try {
    p = fromKey(key, day);
  } catch {
    return;
  }
  const points = score(p, entry.best);
  if (!Number.isFinite(points) || points > 100 + 25 * entry.best) return;
  const result = { puzzle: p, key, moves: entry.best, mode: p.mode, points };
  scores.set(entry, result);
  return result;
}

// Yield between puzzles so a cold save never needs every solver in one frame.
export function* summaryBatches(
  records: Save["records"],
  budgetMs = 4,
  day = today(),
) {
  let started = performance.now();
  const modes: Record<Mode, ModeStats> = {
    classic: { solved: 0, points: 0, best: 0 },
    daily: { solved: 0, points: 0, best: 0 },
    weekly: { solved: 0, points: 0, best: 0 },
    secret: { solved: 0, points: 0, best: 0 },
    trail: { solved: 0, points: 0, best: 0 },
    endless: { solved: 0, points: 0, best: 0 },
  };
  let best = 0,
    solved = 0,
    perfect = 0;
  for (const [key, entry] of Object.entries(records)) {
    if (performance.now() - started >= budgetMs) {
      yield;
      started = performance.now();
    }
    const result = scoredRecord(key, entry, day);
    if (!result) continue;
    const { mode, points, moves } = result;
    // score() equals the unpenalized value for moves iff moves is optimal.
    // This avoids a second search for the same board and target.
    const maximum = 100 + 25 * moves;
    if (points === maximum) perfect++;
    const stats = modes[mode];
    stats.solved++;
    stats.points += points;
    stats.best = Math.max(stats.best, points);
    solved++;
    best = Math.max(best, points);
  }
  return { classic: modes.classic.points, best, solved, perfect, modes };
}

export function summarize(records: Save["records"]) {
  const scan = summaryBatches(records, Infinity);
  const result = scan.next();
  if (!result.done) throw new Error("Unexpected incomplete summary");
  return result.value;
}
