import { goalKey, type Goal, type Proof } from "../engine/trophies";
export type World = {
  trophies?: Proof[];
  trophyAlbum?: string[];
  trophyGoals?: Goal[];
  shareTrophies?: boolean;
  season?: number;
  weather?: number;
  slots?: number[];
  decor?: number[];
  nickname?: string;
  accessory?: number;
  stages?: string[];
  rewards?: string[];
  shared?: { seed: number; date: string }[];
  invitations?: { token: string; expires: number }[];
  treasures?: number[];
  dusk?: boolean;
  hybrids?: number[];
  publicGarden?: boolean;
  peak?: number;
  quests?: string[];
  soundtrack?: number[][];
  duet?: boolean;
  tempo?: 200 | 300 | 450;
  species?: number[];
  alternate?: boolean;
  unlocked?: string[];
  boardTheme?: string;
  soundPack?: string;
  props?: string[];
  marketAccessory?: string;
};

export function mergeWorld(a?: World, b?: World): World | undefined {
  if (!a && !b) return;
  const world: World = { ...b, ...a };
  for (const field of ["stages", "rewards", "unlocked", "props"] as const) {
    if (a?.[field] || b?.[field])
      world[field] = [
        ...new Set([...(a?.[field] ?? []), ...(b?.[field] ?? [])]),
      ];
  }
  if (a?.invitations || b?.invitations) {
    const now = Date.now();
    const entries = [...(a?.invitations ?? []), ...(b?.invitations ?? [])]
      .filter((i) => i.expires > now)
      .sort((x, y) => x.expires - y.expires);
    world.invitations = [
      ...new Map(entries.map((i) => [i.token, i])).values(),
    ].sort((x, y) => y.expires - x.expires);
    if (world.invitations.length > 64)
      throw Error(
        "More than 64 active invitations. Both saves are safe. Retry after older links expire.",
      );
  }
  if (a?.shared || b?.shared) {
    const receipts = [...(a?.shared ?? []), ...(b?.shared ?? [])].sort((x, y) =>
      y.date.localeCompare(x.date),
    );
    world.shared = [...new Map(receipts.map((i) => [i.seed, i])).values()];
    if (world.shared.length > 512)
      throw Error("The shared album is full. Both gardens remain saved.");
  }
  for (const field of ["hybrids", "species", "treasures"] as const) {
    if (a?.[field] || b?.[field])
      world[field] = [
        ...new Set([...(a?.[field] ?? []), ...(b?.[field] ?? [])]),
      ];
  }
  if ((world.treasures?.length ?? 0) > 256)
    throw Error("The plant collection is full. Both gardens remain saved.");
  if ((world.hybrids?.length ?? 0) > 512)
    throw Error(
      "The combined garden exceeds 512 shared flowers. Both gardens remain saved.",
    );
  if (a?.peak || b?.peak) world.peak = Math.max(a?.peak ?? 0, b?.peak ?? 0);
  if (a?.alternate || b?.alternate) world.alternate = true;
  // An existing opt-out always wins. A guest cannot make an account public.
  if (a?.publicGarden !== undefined || b?.publicGarden !== undefined)
    world.publicGarden = a?.publicGarden === true && b?.publicGarden !== false;
  if (world.publicGarden) {
    for (const field of ["slots", "season", "decor", "weather"] as const) {
      if (a?.[field] === undefined) delete world[field];
    }
  }
  // Display proofs must follow the source of the selected slots. Never
  // promote a guest's private pins into an account's public collection.
  if (a?.slots !== undefined || world.publicGarden) {
    if (a?.trophies) world.trophies = a.trophies;
    else delete world.trophies;
  }
  if (a?.shareTrophies !== undefined || b?.shareTrophies !== undefined)
    world.shareTrophies = !!(
      world.publicGarden &&
      a?.shareTrophies &&
      b?.shareTrophies !== false
    );
  if (a?.trophyGoals || b?.trophyGoals)
    world.trophyGoals = [
      ...new Map(
        [...(a?.trophyGoals ?? []), ...(b?.trophyGoals ?? [])].map((g) => [
          goalKey(g),
          g,
        ]),
      ).values(),
    ].slice(0, 25);
  return world;
}
