import { mix, type Save } from "../../progress/game";
export function giftDay(now = new Date()) {
  return now.toISOString().slice(0, 10) + "T00:00:00.000Z";
}
export type Gift = { seed: number; date: string };
export type Receipt = { token: string; expires: number };
export function hybrid(a: number, b: number) {
  // Equal parents used to XOR to zero regardless of species.
  return a === b ? mix(a, 0x9e3779b9) : mix(Math.min(a, b), Math.max(a, b));
}
// Ten base-ten pitches uniquely encode the 32-bit seed, low digit first.
export function melody(seed: number) {
  return Array.from({ length: 10 }, () => {
    const pitch = seed % 10;
    seed = Math.floor(seed / 10);
    return pitch < 5 ? pitch + 10 : pitch - 5;
  });
}
export function receiveGifts(save: Save, gifts: Gift[]): Save {
  const world = save.world;
  const hybrids = new Set(world?.hybrids);
  const shared = new Map(world?.shared?.map((g) => [g.seed, g]));
  let changed = false;
  for (const g of gifts) {
    if (
      !Number.isInteger(g.seed) ||
      g.seed < 0 ||
      g.seed > 4294967295 ||
      !Number.isFinite(Date.parse(g.date))
    )
      continue;
    if (!hybrids.has(g.seed) && hybrids.size >= 512) continue;
    if (!shared.has(g.seed) && shared.size >= 512) continue;
    if (!hybrids.has(g.seed) || !shared.has(g.seed)) {
      hybrids.add(g.seed);
      shared.set(g.seed, g);
      changed = true;
    }
  }
  if (!changed) return save;
  return {
    ...save,
    world: { ...world, hybrids: [...hybrids], shared: [...shared.values()] },
  };
}
