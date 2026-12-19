import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { cells, mask, points, solver, x, y, label } from "../src/engine/puzzle";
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
    const { ends, ways } = solver()(board);
    if (!ways) throw Error(line);
    return { board, targets: points(ends), multiple: ways > 1 };
  });
let seed = 3727;
function pool(n: number, size: number) {
  return Array.from({ length: n }, () => {
    for (;;) {
      const set = new Set<number>();
      while (set.size < size) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        set.add(seed % 25);
      }
      const board = mask([...set]);
      if (!seen.has(board) && solver()(board).ways && reserve(board))
        return board;
    }
  });
}
if (published && classic.length < published.classic.length)
  throw Error("Cannot remove published levels");
function extend(old: number[] = [], count: number, size: number) {
  for (const b of old)
    if (!reserve(b))
      throw Error("Published special layout conflicts with a campaign board");
  return [...old, ...pool(count - old.length, size)];
}
const special = {
  daily: extend(published?.daily, 1096, 8),
  weekly: extend(published?.weekly, 52, 7),
  secret: extend(
    published?.secret ?? pool(1, 5),
    Math.ceil(classic.length / 10),
    10,
  ),
};
writeFileSync(output, JSON.stringify({ classic, ...special }) + "\n");
