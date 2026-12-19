export const cells = Array.from({ length: 25 }, (_, i) => i);
export const x = (p: number) => p % 5,
  y = (p: number) => Math.floor(p / 5);
export const label = (p: number) => "ABCDE"[x(p)] + (1 + y(p));
export const bit = (p: number) => 1 << p;
export const mask = (ps: number[]) => ps.reduce((m, p) => m | bit(p), 0);
export const points = (m: number) => cells.filter((p) => m & bit(p));
const reflections = cells.map((c) =>
  cells.flatMap((p) => {
    const a = 2 * x(c) - x(p),
      b = 2 * y(c) - y(p);
    return p < c && a >= 0 && a < 5 && b >= 0 && b < 5
      ? [bit(p) | bit(b * 5 + a)]
      : [];
  }),
);
export function matches(board: number, c: number) {
  if (!reflections[c] || board & bit(c)) return 0;
  let out = 0;
  for (const pair of reflections[c]) if ((board & pair) === pair) out |= pair;
  return out;
}
export function move(board: number, c: number) {
  const take = matches(board, c);
  return take ? (board ^ take) | bit(c) : board;
}
export function won(board: number, target?: number) {
  return target === undefined
    ? board > 0 && !(board & (board - 1))
    : board === bit(target);
}
type Result = { cost: number; next: number; ends: number; ways: number };
export function solver(target?: number) {
  const cache = new Map<number, Result>();
  function search(board: number): Result {
    const known = cache.get(board);
    if (known) return known;
    if (won(board, target)) return { cost: 0, next: -1, ends: board, ways: 1 };
    const best = { cost: Infinity, next: -1, ends: 0, ways: 0 };
    for (const c of cells) {
      const after = move(board, c);
      if (after === board) continue;
      const child = search(after);
      best.ends |= child.ends;
      best.ways = Math.min(2, best.ways + child.ways);
      if (child.cost + 1 < best.cost) {
        best.cost = child.cost + 1;
        best.next = c;
      }
    }
    cache.set(board, best);
    return best;
  }
  return search;
}
