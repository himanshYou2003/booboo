import { puzzleKey, uploadedSaveSchema } from "../models";
import {
  campaign,
  today,
  lastStoredDay,
  released,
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
  canAffordUnlocks,
  marketById,
  freeCompanions,
  companionItemId,
  decodeProof,
  trophyFor,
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
  return resolveAt(id, today());
}
function resolveAt(id: string, day: number) {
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
  requireValid(released(id, day), "Future seed");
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
function sameArray(a?: number[], b?: number[]) {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function sameRun(a: Run, b?: Run) {
  return (
    !!b &&
    a.guided === b.guided &&
    sameArray(a.path, b.path) &&
    sameArray(a.parents, b.parents)
  );
}
function sameRecord(
  a: Save["records"][string],
  b?: Save["records"][string],
) {
  if (!b || a.best !== b.best || a.flowers.length !== b.flowers.length)
    return false;
  for (let i = 0; i < a.flowers.length; i++) {
    const x = a.flowers[i],
      y = b.flowers[i];
    if (x.seed !== y.seed || !sameRun(x, y)) return false;
  }
  return true;
}
// The rolling record can evict a displayed win. Recompute each proof from
// Classic geometry independently of its artwork, account peak or best time.
function verifyTrophies(s: Save, verified?: Save) {
  const pins = new Set<number>();
  for (const { level, path } of s.world?.trophies ?? []) {
    const trophy = trophyFor(level, path);
    requireValid(
      trophy && s.records["classic/" + (level - 1)],
      "Invalid trophy route",
    );
    requireValid(!pins.has(trophy.seed), "Duplicate trophy");
    pins.add(trophy.seed);
  }
  const album = s.world?.trophyAlbum;
  if (!album?.length) return;
  requireValid(new Set(album).size === album.length, "Duplicate trophy proof");
  const previous = new Set(verified?.world?.trophyAlbum);
  for (const code of album) {
    const proof = decodeProof(code);
    requireValid(
      proof && s.records["classic/" + (proof.level - 1)] &&
        (previous.has(code) || trophyFor(proof.level, proof.path)),
      "Invalid trophy album entry",
    );
  }
}
export function validateSave(raw: unknown, verified?: Save): Save {
  const parsed = uploadedSaveSchema.parse(raw);
  const day = lastStoredDay();
  const s: Save = { ...parsed, current: resolveAt(parsed.current.key, day) };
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
  // Verify every new or modified route, skipping entries identical to the
  // player's already-verified server save so multi-year syncs stay O(delta).
  checkMode(s, s.current);
  for (const [id, entry] of Object.entries(s.records)) {
    const unchanged = sameRecord(entry, verified?.records[id]);
    if (unchanged && !id.startsWith("weekly/") && !id.startsWith("secret/"))
      continue;
    const p = resolveAt(id, day);
    checkMode(s, p);
    if (unchanged) continue;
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
    const unchanged = sameRun(r, verified?.runs[id]);
    if (unchanged && !id.startsWith("weekly/") && !id.startsWith("secret/"))
      continue;
    const p = resolveAt(id, day);
    checkMode(s, p);
    if (unchanged) continue;
    verifyRun(p, r);
  }
  verifyTrophies(s, verified);
  const unlockedItems = s.world?.unlocked ?? [];
  if (unlockedItems.length) {
    requireValid(
      new Set(unlockedItems).size === unlockedItems.length &&
        unlockedItems.every((id) => Boolean(marketById[id])),
      "Invalid market item",
    );
    requireValid(
      canAffordUnlocks(s, unlockedItems),
      "Insufficient Bloom Coins",
    );
  }
  if (s.companion && !freeCompanions.has(s.companion)) {
    requireValid(
      unlockedItems.includes(companionItemId(s.companion)) ||
        verified?.companion === s.companion,
      "Companion is locked",
    );
  }
  if (s.world?.boardTheme && s.world.boardTheme !== "meadow_classic") {
    requireValid(
      unlockedItems.includes("theme_" + s.world.boardTheme),
      "Board theme is locked",
    );
  }
  if (s.world?.soundPack && s.world.soundPack !== "marimba") {
    requireValid(
      unlockedItems.includes("sound_" + s.world.soundPack),
      "Sound pack is locked",
    );
  }
  if (s.world?.marketAccessory) {
    requireValid(
      unlockedItems.includes("accessory_" + s.world.marketAccessory),
      "Accessory is locked",
    );
  }
  if (s.world?.props?.length) {
    requireValid(
      s.world.props.every((prop) => unlockedItems.includes("prop_" + prop)),
      "Garden prop is locked",
    );
  }
  return resumeUnlocked(s);
}
