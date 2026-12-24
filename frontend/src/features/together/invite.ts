import type { Puzzle } from "../../content/catalog";
import { fromKey } from "../../progress/files";
import type { Bloom } from "../../progress/game";

export type Invitation =
  | {
      kind: "puzzle";
      puzzle: Puzzle;
      seed?: number;
      moves?: number;
      id?: string;
    }
  | { kind: "return"; puzzle: Puzzle; seed: number; partner: number }
  | {
      kind: "music";
      tracks: number[][];
      duet: boolean;
      tempo: 200 | 300 | 450;
    };

export { hybrid } from "./rewards";
export function challenge(p: Puzzle, b?: Bloom) {
  return (
    "puzzle=" +
    encodeURIComponent(p.key) +
    (b ? "&seed=" + b.seed + "&moves=" + b.path.length : "")
  );
}
export function musicQuery(tracks: number[][], duet = false, tempo = 300) {
  // Only share pitches. Different cells can play the same note.
  return (
    "music=" +
    tracks
      .map((track) => track.map((c) => (c % 5) + (c < 10 ? 5 : 0)).join(""))
      .join(".") +
    "&tempo=" +
    tempo +
    (duet ? "&duet=1" : "")
  );
}
function seed(v: string | null) {
  if (!v || !/^\d{1,10}$/.test(v) || Number(v) > 4294967295)
    throw Error("Invalid flower");
  return Number(v);
}
export function invitation(url: string): Invitation | undefined {
  try {
    const params = new URL(url).searchParams;
    const song = params.get("music");
    if (song && /^\d{1,10}(\.\d{1,10}){0,7}$/.test(song))
      return {
        kind: "music",
        duet: params.get("duet") === "1" && song.includes("."),
        tempo:
          params.get("tempo") === "450"
            ? 450
            : params.get("tempo") === "200"
              ? 200
              : 300,
        tracks: song
          .split(".")
          .map((s) => [...s].map((n) => (+n < 5 ? +n + 10 : +n - 5))),
      };
    const key = params.get("puzzle");
    if (!key || !/^(classic|daily|trail)\//.test(key)) return;
    const puzzle = fromKey(key);
    if (!params.has("seed")) return { kind: "puzzle", puzzle };
    const original = seed(params.get("seed"));
    if (params.has("partner"))
      return {
        kind: "return",
        puzzle,
        seed: original,
        partner: seed(params.get("partner")),
      };
    const moves = Number(params.get("moves"));
    if (!Number.isInteger(moves) || moves < 1 || moves > 10) return;
    const id = params.get("invite");
    return {
      kind: "puzzle",
      puzzle,
      seed: original,
      moves,
      ...(id && /^[0-9a-f]{48}$/.test(id) ? { id } : {}),
    };
  } catch {
    return;
  }
}
