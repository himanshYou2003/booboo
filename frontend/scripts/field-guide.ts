import { writeFileSync } from "node:fs";
import { campaign } from "../src/content/catalog";
import { move, solver } from "../src/engine/puzzle";
import { variety } from "../src/engine/fusion";
import { reconstruct } from "../src/progress/game";

// One deterministic shortest route per Classic puzzle. No solver work in the gallery.
const rows = Array.from({ length: 64 }, () => ({
  level: 0,
  path: [] as number[],
  count: 0,
}));
for (const p of campaign) {
  const next = solver(p.target);
  const path: number[] = [];
  let board = p.board;
  while (next(board).cost) {
    const c = next(board).next;
    if (c < 0) throw Error(p.key);
    path.push(c);
    board = move(board, c);
  }
  const { flowers } = reconstruct(p, { path, guided: false });
  const row = rows[variety(flowers[path[path.length - 1]])];
  row.count++;
  if (!row.level) {
    row.level = p.i + 1;
    row.path = path;
  }
}
if (rows.some((r) => !r.level)) throw Error("Unreachable flower");
writeFileSync(
  "src/features/botany/guide.json",
  JSON.stringify(rows, null, 2) + "\n",
);
console.log(rows.map((r) => r.count).sort((a, b) => a - b));
