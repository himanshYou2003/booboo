import { bit, cells, matches, move, points, type solver } from "./puzzle";

type Insight = {
  tip: string;
  kind: "dead" | "finish" | "combo" | "choice" | "target" | "normal";
  undo: number;
};

export function insight(
  states: number[],
  search: ReturnType<typeof solver>,
  target?: number,
): Insight {
  const last = states.length - 1;
  const board = states[last] ?? 0;
  const { cost } = search(board);
  if (!Number.isFinite(cost)) {
    let i = last - 1;
    while (i >= 0 && !search(states[i]).ways) i--;
    if (i < 0)
      return {
        kind: "dead",
        tip: "No winning path here. Restart the puzzle.",
        undo: 0,
      };

    const undo = last - i;
    const reason =
      target !== undefined
        ? "The butterfly is out of reach."
        : cells.some((c) => matches(board, c))
          ? "None of these merges can win."
          : "No merges left.";
    return {
      kind: "dead",
      tip: `${reason} Undo ${undo} move${undo === 1 ? "" : "s"} and try another pair.`,
      undo,
    };
  }

  if (cost <= 1)
    return {
      kind: "finish",
      tip:
        cost === 0
          ? "You did it! One flower remains."
          : target !== undefined
            ? "One merge left! Check that every pair balances around the butterfly."
            : "One merge can finish it! Look for a midpoint shared by all the flowers.",
      undo: 0,
    };

  let viable = 0;
  let pairs = 1;
  const unsafe = new Set<number>();
  for (const c of cells) {
    const after = move(board, c);
    if (after === board) continue;
    const child = search(after);
    const count = points(matches(board, c)).length / 2;
    if (child.cost + 1 !== cost) unsafe.add(count);
    if (!child.ways) continue;
    viable++;
    if (child.cost + 1 === cost) pairs = Math.max(pairs, count);
  }

  if (pairs > 1)
    return {
      kind: "combo",
      tip: unsafe.has(pairs)
        ? `Several moves merge ${pairs} pairs. Compare what each leaves before choosing.`
        : `Look for ${pairs} pairs sharing one empty midpoint. That keeps the shortest path open.`,
      undo: 0,
    };
  if (target !== undefined)
    return {
      kind: "target",
      tip:
        board & bit(target)
          ? "The butterfly needs an empty spot for the last merge. Plan to clear it first."
          : "Work backward. Which flowers could end up opposite each other around the butterfly?",
      undo: 0,
    };
  if (viable > 1)
    return {
      kind: "choice",
      tip: `${viable} different merges can still win. Compare the pairs each would leave behind.`,
      undo: 0,
    };
  return {
    kind: "normal",
    tip: "Only one merge keeps a win possible. Picture the next pair before you tap.",
    undo: 0,
  };
}
