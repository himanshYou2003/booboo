import { test } from "node:test";
import assert from "node:assert/strict";
import { campaign, puzzle } from "../src/content/catalog";
import {
  album,
  decodeProof,
  displaySet,
  encodeProof,
  goalFor,
  goalMatches,
  pinned,
  specimen,
  trophyFor,
} from "../src/engine/trophies";
import { points } from "../src/engine/puzzle";
import {
  display,
  goalsFor,
  setLayout,
} from "../src/features/trophies/collections";
import { initial, update, type Save } from "../src/progress/game";
import { parseSave } from "../src/progress/files";
import { mergeProgress } from "../src/progress/merge";
import { earnedCoins } from "../src/progress/coins";

const shapes = [
  [2, 12],
  [2, 7, 17, 12],
  [2, 10, 14, 12],
  [2, 10, 6, 14, 18, 12],
  [2, 10, 14, 8, 16, 12],
];
const ways = [
  [7, 15, 12],
  [11, 13, 12],
  [13, 11, 12],
];
// Seven shortest finishes at C3 with the four-flower collision on moves 1–7.
const voices = [
  [16, 6, 13, 8, 12, 18, 12],
  [6, 16, 13, 8, 12, 18, 12],
  [6, 13, 16, 8, 12, 18, 12],
  [6, 11, 21, 12, 18, 13, 12],
  [6, 11, 13, 21, 12, 18, 12],
  [6, 13, 8, 18, 12, 16, 12],
  [6, 11, 12, 16, 23, 13, 12],
];

function win(level: number, paths: number[][], base: Save = initial): Save {
  return paths.reduce<Save>(
    (save, path) =>
      update(
        { ...save, current: campaign[level - 1] },
        { path, guided: false },
      ),
    base,
  );
}
function proof(level: number, path: number[]) {
  const t = specimen({ level, path });
  assert.ok(t);
  return t;
}

test("trophies describe the specific solved route, not the record best or global peak", () => {
  const s = win(1, shapes);
  const last = s.records["classic/0"].flowers[0];
  assert.equal(s.records["classic/0"].best, 2);
  assert.equal(s.world?.peak, 6);
  const t = proof(1, last.path);
  assert.equal(t.seed, last.seed);
  assert.equal(t.perfect, false);
  assert.deepEqual(t.counts, [2, 2, 2, 2, 2, 2]);
  assert.deepEqual(points(t.mask), [8, 16]);
  assert.deepEqual(decodeProof(encodeProof(t)), { level: 1, path: last.path });
  for (const path of [[], [2], [0], [2, 12, 12], [25, 12]])
    assert.equal(trophyFor(1, path), undefined);
  for (const code of ["1:az", "1001:a", "01:cm", "1:cm:cm"])
    assert.equal(decodeProof(code), undefined);
});

test("Five Origins rewards distinct final formations and checks centre and flank placement", () => {
  const items = shapes.map((path) => proof(1, path));
  const goals = goalsFor(1);
  assert.deepEqual(
    goals.map((g) => points(g.mask!).join(",")).sort(),
    ["2,5,9,15,19,22", "2,7,17,22", "2,10,14,22", "6,18", "8,16"].sort(),
  );
  assert.equal(goalMatches(goalFor(items[3]), items[4]), false);
  assert.equal(goalMatches(goalFor(items[1]), proof(1, [2, 17, 7, 12])), true);
  const layout = setLayout(1, items);
  assert.ok(layout);
  assert.equal(displaySet(layout), "Five Origins");
  const [centre, left, right, a, b] = layout;
  assert.equal(displaySet([left, centre, right, a, b]), undefined);
  assert.equal(displaySet([centre, left, right, b, b]), undefined);
});

test("Three Ways Home accepts alternate colors, rejects repeated patterns and distinguishes order", () => {
  const [burst, first, second] = ways.map((path) => proof(42, path));
  const alt = proof(42, [15, 7, 12]);
  assert.notEqual(alt.seed, burst.seed);
  assert.equal(goalMatches(goalFor(burst), alt), true);
  assert.equal(first.mask, second.mask);
  assert.equal(goalMatches(goalFor(first), second), false);
  assert.deepEqual(
    goalsFor(42)
      .map((g) => g.counts.join())
      .sort(),
    ["2,2,6", "2,4,4", "4,2,4"],
  );
  const row = [burst, first, second];
  assert.equal(
    displaySet(row, [burst.seed, 0, second.seed, first.seed]),
    undefined,
  );
  assert.equal(
    displaySet(row, [burst.seed, first.seed, 0, second.seed]),
    "Three Ways Home",
  );
  assert.equal(displaySet([burst, alt, second]), undefined);
  assert.equal(displaySet([alt, first, second]), "Three Ways Home");
  assert.equal(goalMatches({ ...goalFor(first), finish: 11 }, first), false);
  assert.equal(goalMatches({ ...goalFor(first), level: 1 }, first), false);
});

test("Five Voices survives rotating history, allows nonconsecutive beats and supports either direction", () => {
  const s = win(62, voices);
  assert.equal(s.records["classic/61"].flowers.length, 5);
  assert.equal(goalsFor(62).length, 7);
  const restored = album(parseSave(JSON.stringify(s)));
  assert.deepEqual(
    restored.map((t) => t.counts.indexOf(4)).sort(),
    [0, 1, 2, 3, 4, 5, 6],
  );
  const pattern = restored.filter((t) => ![1, 5].includes(t.counts.indexOf(4)));
  assert.equal(setLayout(62, pattern.slice(1)), undefined);
  const layout = setLayout(62, pattern);
  assert.ok(layout);
  const [centre, left, right, farLeft, farRight] = layout;
  assert.equal(displaySet(layout), "Five Voices");
  assert.equal(
    displaySet([centre, right, left, farRight, farLeft]),
    "Five Voices",
  );
  assert.equal(displaySet([centre, right, left, farLeft, farRight]), undefined);
});

test("pinning preserves the exact route even after history rotates and leaves gameplay alone", () => {
  const s = win(1, [shapes[0]]);
  const t = proof(1, shapes[0]);
  const planted = display(s, [t], 0);
  assert.equal(planted.records, s.records);
  assert.equal(planted.runs, s.runs);
  assert.equal(planted.current, s.current);
  assert.deepEqual(planted.order, s.order);
  assert.equal(earnedCoins(planted), earnedCoins(s));
  assert.equal(s.world?.slots, undefined);
  const replayed = win(1, [...shapes.slice(1), [2, 17, 7, 12]], planted);
  assert.ok(
    !replayed.records["classic/0"].flowers.some((f) => f.seed === t.seed),
  );
  assert.deepEqual(pinned(parseSave(JSON.stringify(replayed))), [t]);
  assert.deepEqual(pinned({ ...s, world: { slots: [t.seed] } }), []);
  assert.deepEqual(
    pinned({ ...replayed, world: { ...replayed.world, slots: [99] } }),
    [],
  );
  const incomplete = update(initial, { path: [2], guided: false });
  assert.deepEqual(album(incomplete), []);
  const trail = update(
    { ...initial, current: puzzle("trail", 0, 12) },
    { path: shapes[0], guided: false },
  );
  assert.deepEqual(album(trail), []);
  assert.equal(trail.world?.trophyAlbum, undefined);
});

test("merge retains discoveries without publishing a guest's slots or enabling trophy sharing", () => {
  const left = win(62, voices.slice(0, 5));
  const right = win(62, voices.slice(5));
  const guest = display(right, [proof(62, voices[6])], 0);
  const account = {
    ...left,
    world: { ...left.world, publicGarden: true, slots: [99] },
  };
  const merged = mergeProgress(account, {
    ...guest,
    world: { ...guest.world, shareTrophies: true },
  });
  assert.deepEqual(merged.world?.slots, [99]);
  assert.ok(!merged.world?.shareTrophies);
  assert.deepEqual(pinned(merged), []);
  assert.equal(album(merged).length, 7);
  assert.deepEqual(
    mergeProgress(merged, guest).world?.trophyAlbum,
    merged.world?.trophyAlbum,
  );
});

test("two legacy profiles keep all discoverable patterns before the five-variant merge cap", () => {
  const legacy = (paths: number[][]): Save => ({
    ...win(62, paths),
    world: undefined,
  });
  const combined = mergeProgress(
    legacy(voices.slice(0, 5)),
    legacy(voices.slice(5)),
  );
  assert.equal(combined.records["classic/61"].flowers.length, 5);
  assert.equal(album(combined).length, 7);
});

test("moving a displayed trophy swaps its proof, and a full collection round-trips through backup", () => {
  const save = win(1, shapes);
  const layout = setLayout(1, album(save));
  assert.ok(layout);
  const grown = display(save, layout);
  const left = layout[1],
    centre = layout[0];
  const swapped = display(grown, [left], 0);
  assert.deepEqual(pinned(swapped).slice(0, 2), [left, centre]);
  assert.equal(displaySet(pinned(swapped)), undefined);
  const restored = parseSave(JSON.stringify(grown));
  assert.equal(displaySet(pinned(restored)), "Five Origins");
  for (const bad of [
    { trophyAlbum: ["1:c"] },
    { trophyAlbum: ["1:cm", "1:cm"] },
    { trophies: [{ level: 1, path: [2], seed: centre.seed }] },
    { trophies: [{ level: 42, path: ways[0] }] },
    { trophyGoals: [{ level: 42, finish: 12, counts: [2, 3, 6] }] },
  ]) {
    assert.throws(() =>
      parseSave(
        JSON.stringify({ ...grown, world: { ...grown.world, ...bad } }),
      ),
    );
  }
});

test("the same goal from two saves uses one slot regardless of field order", () => {
  const goal = goalFor(proof(1, shapes[0]));
  const { counts, level, mask, finish } = goal;
  const combined = mergeProgress(
    { ...initial, world: { trophyGoals: [goal] } },
    { ...initial, world: { trophyGoals: [{ counts, mask, finish, level }] } },
  );
  assert.deepEqual(combined.world?.trophyGoals, [goal]);
});
