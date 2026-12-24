import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  cells,
  mask,
  matches,
  points,
  solver,
  x,
  y,
  label,
} from "../src/engine/puzzle";
const output = "src/content/layouts.json";
const published = existsSync(output)
  ? JSON.parse(readFileSync(output, "utf8"))
  : null;
const seen = new Set<number>();
function reserve(board: number) {
  if (seen.has(board)) return false;
  for (let i = 0; i < 8; i++) {
    seen.add(
      mask(
        points(board).map((p) => {
          const a = i & 1 ? 4 - x(p) : x(p),
            b = i & 2 ? 4 - y(p) : y(p);
          return i & 4 ? a * 5 + b : b * 5 + a;
        }),
      ),
    );
  }
  return true;
}
const classic = readFileSync("BLOOM.md", "utf8")
  .split("## Appendix A")[1]
  .trim()
  .split("\n")
  .filter((l) => /^\| \d+ \|/.test(l))
  .map((line, i) => {
    const [, id, dots] = line.split("|").map((s) => s.trim());
    const positions = dots
      .split(/\s+/)
      .map((s) => cells.findIndex((p) => label(p) === s));
    if (
      positions.includes(-1) ||
      positions.length !== new Set(positions).size ||
      positions.length > 11
    )
      throw Error(line);
    const board = mask(positions);
    if (published?.classic[i] && published.classic[i].board !== board)
      throw Error("Changing published boards requires save migration");
    if (+id !== i + 1 || !reserve(board)) throw Error(line);
    const { ends, ways, cost } = solver()(board);
    if (!ways) throw Error(line);
    return { board, targets: points(ends), multiple: ways > 1, shortest: cost };
  });
let seed = 3727;
function candidate(size: number, cost?: number, opening?: "combo" | "choice") {
  for (let attempt = 0; attempt < 10000; attempt++) {
    const set = new Set<number>();
    while (set.size < size) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      set.add(seed % 25);
    }
    const board = mask([...set]);
    if (seen.has(board)) continue;
    const search = solver();
    const result = search(board);
    if (!result.ways || (cost !== undefined && result.cost !== cost)) continue;
    if (opening === "combo" && points(matches(board, result.next)).length < 4)
      continue;
    if (opening === "choice" && points(result.ends).length < 2) continue;
    reserve(board);
    return {
      board,
      targets: points(result.ends),
      multiple: result.ways > 1,
      shortest: result.cost,
    };
  }
  throw Error("No board matched the requested difficulty");
}
function pool(n: number, size: number) {
  return Array.from({ length: n }, () => candidate(size).board);
}

// The order of these draws is part of the published save format. Always
// replay it from the same seed, including on a checkout without layouts.json.
const campaignSize = 1000;
const special = {
  daily: pool(1096, 8),
  weekly: pool(52, 7),
  secret: [...pool(1, 5), ...pool(campaignSize / 10 - 1, 10)],
};

// Each meadow opens with a combo, introduces a choice of final cells,
// eases off after the first peak, then builds to its longest puzzle.
// Shortest paths are a pacing proxy, not an estimate of player win rates.
const arcs = [
  [3, 4, 5, 4, 6, 4, 5, 6, 5, 7],
  [4, 5, 6, 5, 7, 4, 6, 5, 7, 8],
  [4, 6, 5, 7, 6, 5, 6, 7, 6, 8],
];
while (classic.length < campaignSize) {
  const i = classic.length;
  const slot = i % 10;
  const arc = arcs[i < 300 ? 0 : i < 650 ? 1 : 2];
  const cost = arc[slot];
  // A pair reduces the flower count by one. Two extra flowers allow a
  // simultaneous two-pair merge while preserving the planned route length.
  const size = cost + (slot === 0 && cost <= 4 ? 5 : 3);
  classic.push(
    candidate(
      size,
      cost,
      slot === 0 ? "combo" : slot === 2 ? "choice" : undefined,
    ),
  );
}
const layouts = { classic, ...special };
if (published) {
  for (const mode of Object.keys(layouts) as (keyof typeof layouts)[]) {
    const previous: number[] =
      mode === "classic"
        ? published.classic.map((p: { board: number }) => p.board)
        : published[mode];
    const next =
      mode === "classic" ? classic.map((p) => p.board) : layouts[mode];
    if (previous.some((board, i) => board !== next[i]))
      throw Error(
        "Changing published " + mode + " layouts requires save migration",
      );
  }
}
writeFileSync(output, JSON.stringify(layouts) + "\n");
