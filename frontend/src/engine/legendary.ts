import type { Puzzle } from "../content/catalog";
import type { Save } from "../progress/game";
import { bit, matches, points } from "./puzzle";

// Split one existing plant into exactly five opposite pairs. No occupied
// pair may straddle the centre or the merge would change the ranked layout.
export function legendaryOpening(p: Puzzle) {
  if (p.mode !== "classic") return;
  for (const centre of points(p.board)) {
    const rest = p.board ^ bit(centre);
    if (matches(rest, centre)) continue;
    const free = points(matches(((1 << 25) - 1) ^ p.board, centre));
    if (free.length < 10) continue;
    let board = rest;
    for (const cell of free.slice(0, 5))
      board |= bit(cell) | bit(2 * centre - cell);
    return { centre, board, id: "sun-" + p.i };
  }
}

export function collectSun(save: Save, p: Puzzle, centre: number): Save {
  const opening = legendaryOpening(p);
  const stages = save.world?.stages ?? [];
  if (
    !opening ||
    opening.centre !== centre ||
    save.current.key !== p.key ||
    save.runs[p.key]?.path.length ||
    stages.includes(opening.id)
  )
    return save;
  return {
    ...save,
    world: {
      ...save.world,
      peak: Math.max(10, save.world?.peak ?? 0),
      stages: [...stages, opening.id],
    },
  };
}
