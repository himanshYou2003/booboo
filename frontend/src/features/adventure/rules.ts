import {
  bit,
  cells,
  mask,
  matches,
  move,
  points,
  won,
  x,
  y,
} from "../../engine/puzzle";

export const rules = {
  butterfly: [
    "Golden butterfly",
    "Finish on the butterfly. It visits the numbered spots in order after each nonfinal merge.",
  ],
  ice: [
    "Frozen flowers",
    "Merge beside the ice, even diagonally, to release the frozen flower.",
  ],
  seed: [
    "Sleeping seeds",
    "Gather four or more flowers in one tap to wake the sleeping seed.",
  ],
  portal: [
    "Portals",
    "Merge on the ring to send the new flower to the exit. Use it once to finish.",
  ],
  moon: [
    "Moon flowers",
    "Day and night alternate after each tap. Shadowed flowers sleep until the light changes.",
  ],
  wind: [
    "Wind",
    "Each merge blows every flower one space right. The last column wraps to the first.",
  ],
  stone: [
    "Ancient stones",
    "Stone squares block landings. You can still gather pairs across them.",
  ],
  rainbow: [
    "Rainbow flowers",
    "Gather two or more pairs on the prism to absorb every neighboring flower too.",
  ],
  water: [
    "Water drops",
    "Collect both drops by merging on their squares before your last flower blooms.",
  ],
  mirror: [
    "Mirror garden",
    "Tap the upper board to merge on both. The lower board reflects left and right. Leave one flower in each.",
  ],
} as const;
export type Kind = keyof typeof rules;
export type Puzzle = { kind: Kind; flowers: number[]; marks: number[] };
export type State = {
  board: number;
  turn: number;
  marks: number;
  other: number;
};
export function begin(p: Puzzle): State {
  return {
    board: mask(p.flowers),
    turn: 0,
    marks: p.kind === "mirror" ? 0 : mask(p.marks),
    other: p.kind === "mirror" ? mask(p.marks) : 0,
  };
}
export const reflect = (c: number) => 5 * y(c) + 4 - x(c);
const neighbors = cells.map((c) =>
  mask(
    cells.filter(
      (d) =>
        d !== c && Math.max(Math.abs(x(c) - x(d)), Math.abs(y(c) - y(d))) === 1,
    ),
  ),
);
export function sleeping(p: Puzzle, s: State) {
  switch (p.kind) {
    case "ice":
    case "seed":
      return s.marks;
    case "moon":
      return bit(p.marks[s.turn % 2]) & s.board;
    default:
      return 0;
  }
}
export function target(p: Puzzle, s: State) {
  return p.kind === "butterfly" ? p.marks[s.turn % p.marks.length] : undefined;
}
export function cleared(p: Puzzle, s: State) {
  if (!won(s.board, target(p, s))) return false;
  switch (p.kind) {
    case "mirror":
      return won(s.other);
    case "portal":
    case "seed":
    case "water":
    case "ice":
    case "rainbow":
      return !s.marks;
    default:
      return true;
  }
}
export function step(p: Puzzle, s: State, c: number): State | undefined {
  if (!Number.isInteger(c) || c < 0 || c >= 25 || s.board & bit(c)) return;
  const taken = matches(s.board & ~sleeping(p, s), c);
  if (!taken) return;
  let { marks, other } = s;
  let board = (s.board ^ taken) | bit(c);
  const combo = points(taken).length >= 4;
  switch (p.kind) {
    case "stone":
      if (marks & bit(c)) return;
      break;
    case "seed":
      if (combo) marks = 0;
      break;
    case "ice":
      marks &= ~neighbors[c];
      break;
    case "portal":
      if (marks && c === p.marks[0]) {
        const exit = bit(p.marks[1]);
        if (board & exit) return;
        board = (board ^ bit(c)) | exit;
        marks = 0;
      }
      break;
    case "wind":
      board = mask(points(board).map((d) => (x(d) === 4 ? d - 4 : d + 1)));
      break;
    case "rainbow":
      if (marks & bit(c)) {
        if (!combo) return;
        board &= ~neighbors[c];
        marks = 0;
      }
      break;
    case "water":
      marks &= ~bit(c);
      break;
    case "mirror": {
      const after = move(other, reflect(c));
      if (after === other) return;
      other = after;
      break;
    }
  }
  return {
    board,
    other,
    marks,
    turn: s.turn + (p.kind === "butterfly" && won(board) ? 0 : 1),
  };
}

// Every valid move reduces the number of flowers. Cache only the active
// puzzle's search and use the same transition function for hints and play.
export function solver(p: Puzzle) {
  const cache = new Map<string, number[] | null>();
  function solve(s: State): number[] | null {
    if (cleared(p, s)) return [];
    const key = [s.board, s.turn, s.marks, s.other].join("/");
    if (cache.has(key)) return cache.get(key)!;
    let best: number[] | null = null;
    for (const c of cells) {
      const next = step(p, s, c);
      if (!next) continue;
      const rest = solve(next);
      if (rest && (!best || rest.length + 1 < best.length)) best = [c, ...rest];
    }
    cache.set(key, best);
    return best;
  }
  return solve;
}
