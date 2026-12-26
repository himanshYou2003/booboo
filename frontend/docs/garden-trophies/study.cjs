// Run from frontend with node --import tsx docs/garden-trophies/study.cjs
const { classic } = require("../../src/content/layouts.json");
const {
  cells,
  label,
  points,
  move,
  matches,
  solver,
  won,
} = require("../../src/engine/puzzle.ts");
const solve = solver();
const counts = {};
function count(name) {
  counts[name] = (counts[name] ?? 0) + 1;
}
for (const [i, { board, shortest }] of classic.entries()) {
  const shapes = new Set(),
    ends = new Set(),
    peaks = new Set(),
    rhythms = new Map();
  let twice = false,
    routes = 0;
  function visit(current, path, sizes) {
    for (const c of cells) {
      const take = matches(current, c);
      if (!take) continue;
      const next = move(current, c);
      if (!Number.isFinite(solve(next).cost)) continue;
      const moves = [...path, c],
        sequence = [...sizes, points(take).length];
      if (!won(next)) {
        visit(next, moves, sequence);
        continue;
      }
      routes++;
      shapes.add(c + "-" + take);
      ends.add(sequence.at(-1));
      peaks.add(Math.max(...sequence));
      if (sequence.filter((n) => n >= 4).length >= 2) twice = true;
      if (moves.length === shortest) {
        if (!rhythms.has(c)) rhythms.set(c, new Set());
        rhythms.get(c).add(sequence.join("-"));
        if (i === 41) console.log("42", moves.map(label), sequence);
      }
    }
  }
  visit(board, [], []);
  if (!routes) throw Error("Unsolved level " + (i + 1));
  for (const size of ends) count("ending " + size);
  for (const size of peaks) count("peak exactly " + size);
  if (twice) count("two or more merges of 4+");
  const largest = Math.max(...Array.from(rhythms.values(), (set) => set.size));
  for (const n of [2, 3, 5]) {
    if (largest >= n) count(n + " shortest patterns at one finish");
    if (shapes.size >= n) count(n + " final shapes at any length");
  }
  if (i === 0)
    console.log(
      "Level 1",
      routes,
      "winning routes,",
      shapes.size,
      "final shapes",
    );
}
console.table(counts);
