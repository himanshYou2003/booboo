import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  mask,
  cells,
  label,
  points,
  move,
  matches,
  solver,
  x,
  y,
  won,
} from "../src/engine/puzzle";
import {
  campaign,
  classic,
  trails,
  masterpiece,
  daily,
  weekly,
  secret,
  puzzle,
  today,
  weekDays,
  Puzzle,
} from "../src/content/catalog";
import {
  initial,
  Save,
  update,
  fresh,
  reconstruct,
  nextClassic,
} from "../src/progress/game";
function verify(p: Puzzle, path?: number[]) {
  const search = solver(p.target);
  let board = p.board;
  const cost = search(board).cost;
  assert.ok(Number.isFinite(cost), p.key);
  if (path) assert.equal(cost, path.length, p.key);
  for (let i = 0; i < cost; i++) {
    const c = path?.[i] ?? search(board).next;
    const occupied = points(board);
    assert.ok(!occupied.includes(c));
    const group = occupied.filter((a) =>
      occupied.some(
        (b) => x(a) + x(b) === 2 * x(c) && y(a) + y(b) === 2 * y(c),
      ),
    );
    assert.ok(group.length >= 2);
    assert.equal(matches(board, c), mask(group));
    board = move(board, c);
  }
  assert.ok(won(board, p.target));
  return cost;
}
test("all documented shortest routes and target counts", () => {
  const rows = readFileSync("BLOOM.md", "utf8")
    .split("## Appendix A")[1]
    .split("\n")
    .filter((l) => /^\| \d+ \|/.test(l));
  assert.equal(rows.length, 120);
  const total = campaign.slice(0, rows.length).reduce((sum, p, i) => {
    const taps = rows[i]
      .split("|")[4]
      .trim()
      .split(" → ")
      .map((s) => cells.findIndex((c) => label(c) === s));
    return sum + verify(p, taps);
  }, 0);
  assert.equal(total, 623);
  assert.equal(trails.length, 2103);
  assert.equal(masterpiece.length, 916);
  for (const p of trails) verify(p);
});
test("all 1000 levels meet their move goals and each new meadow has a recovery and finale", () => {
  assert.equal(campaign.length, 1000);
  assert.equal(secret.length, 100);
  const costs = campaign.map((p, i) => {
    const cost = verify(p);
    assert.equal(cost, classic[i].shortest);
    assert.ok(points(p.board).length <= 11);
    const search = solver()(p.board);
    assert.deepEqual(points(search.ends), classic[i].targets);
    assert.equal(search.ways > 1, classic[i].multiple);
    return cost;
  });
  for (let i = 120; i < campaign.length; i += 10) {
    const board = campaign[i].board;
    assert.ok(points(matches(board, solver()(board).next)).length >= 4);
    assert.ok(classic[i + 2].targets.length >= 2);
    assert.ok(costs[i + 5] < costs[i + 4]);
    assert.ok(costs[i + 9] > Math.max(...costs.slice(i, i + 9)));
  }
});

test("no generated layout repeats another under rotation or reflection", () => {
  const seen = new Set<number>();
  for (const board of [
    ...campaign.map((p) => p.board),
    ...daily,
    ...weekly,
    ...secret,
  ]) {
    let dots = points(board);
    const variants = [];
    for (let turn = 0; turn < 4; turn++) {
      variants.push(mask(dots), mask(dots.map((p) => y(p) * 5 + 4 - x(p))));
      dots = dots.map((p) => x(p) * 5 + 4 - y(p));
    }
    const canonical = Math.min(...variants);
    assert.ok(!seen.has(canonical), String(board));
    seen.add(canonical);
  }
});

test("special layouts are unique, replayable and solvable", () => {
  const boards = new Set(campaign.map((p) => p.board));
  for (const mode of ["daily", "weekly", "secret"] as const) {
    const pool = { daily, weekly, secret }[mode];
    for (const [i, b] of pool.entries()) {
      assert.ok(!boards.has(b));
      boards.add(b);
      verify(puzzle(mode, i));
    }
  }
});
test("level 2 losing branch, undo, invalid taps and oblique pairs", () => {
  const b = campaign[1].board;
  assert.equal(move(b, 0), b);
  assert.equal(move(b, 1 + 5), b);
  assert.deepEqual(points(move(b, 11)), [11, 14]);
  assert.equal(solver()(move(b, 11)).cost, Infinity);
  assert.equal(move(mask([5, 19]), 12), 1 << 12);
  const s = update(
    { ...initial, current: campaign[1] },
    { path: [11], guided: false },
  );
  assert.equal(reconstruct(s.current, s.runs[s.current.key]).states[0], b);
});
function solve(s: Save, p: Puzzle) {
  const run = fresh(s, p),
    search = solver(p.target);
  let b = p.board;
  while (!won(b, p.target)) {
    const c = search(b).next;
    assert.ok(c >= 0);
    run.path.push(c);
    b = move(b, c);
  }
  return update({ ...s, current: p }, run);
}
test("replays, daily hybrids and secret wins preserve original planting order", () => {
  let s = initial;
  for (const i of [3, 1, 0, 4, 2, 3]) s = solve(s, campaign[i]);
  assert.equal(nextClassic(s).i, 5);
  assert.equal(s.records[campaign[3].key].flowers.length, 1);
  for (const p of weekDays(0)) s = solve(s, p);
  for (const mode of ["secret", "weekly"] as const) {
    const p = puzzle(mode, 0);
    assert.equal(fresh(s, p).parents?.length, mode === "weekly" ? 7 : 5);
    s = solve(s, p);
  }
  assert.deepEqual(s.order, [3, 1, 0, 4, 2]);
  assert.equal(today(new Date(Date.UTC(2026, 11, 1))), 0);
  assert.equal(today(new Date(Date.UTC(2027, 0, 1))), 31);
  assert.equal(puzzle("daily", 0).board, puzzle("daily", 1096).board);
  assert.notEqual(puzzle("daily", 0).key, puzzle("daily", 1096).key);
});
test("endless indices reproduce solvable layouts on demand", () => {
  for (let i = 0; i < 200; i++) {
    const p = puzzle("endless", i);
    assert.equal(p.board, puzzle("endless", i).board);
    verify(p);
  }
});

import { fromKey, parseSave } from "../src/progress/files";
import { score } from "../src/progress/score";
test("backups round-trip across modes and reject corrupt play", () => {
  let s = initial;
  for (const p of [
    ...campaign.slice(0, 5),
    ...weekDays(0),
    puzzle("secret", 0),
    puzzle("weekly", 0),
    trails[0],
  ])
    s = solve(s, p);
  const raw = JSON.stringify(s);
  assert.deepEqual(JSON.parse(JSON.stringify(parseSave(raw))), JSON.parse(raw));
  const bad = JSON.parse(raw);
  bad.records["classic/0"].flowers[0].path = [1];
  assert.throws(() => parseSave(JSON.stringify(bad)));
  assert.throws(() => fromKey("trail/0/12"));
  assert.throws(() => fromKey("classic/5000"));
  assert.equal(fromKey("trail/8/13").target, 13);
  assert.equal(score(campaign[0], 2), 150);
  assert.equal(score(campaign[0], 3), 140);
});
test("legacy Classic numbering and recorded route migration", () => {
  assert.throws(() => parseSave(JSON.stringify({ garden: {}, order: [120] })));
  const save = parseSave(
    JSON.stringify({
      bloomLake1: {
        order: [1, 4, 60],
        garden: { 1: { route: ["C1", "C3"] }, 4: {}, 60: {} },
        night: true,
      },
    }),
  );
  assert.deepEqual(save.order, [0, 4, 116]);
  assert.deepEqual(save.records["classic/0"].flowers[0].path, [2, 12]);
  assert.equal(save.night, true);
});
