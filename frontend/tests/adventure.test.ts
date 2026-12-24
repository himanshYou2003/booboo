import test from "node:test";
import assert from "node:assert/strict";
import { bit, cells, mask, points } from "../src/engine/puzzle";
import {
  begin,
  cleared,
  reflect,
  rules,
  sleeping,
  solver,
  step,
  target,
  type Kind,
  type Puzzle,
} from "../src/features/adventure/rules";
import {
  complete,
  guardians,
  guardianRewards,
  lessons,
  seasons,
  stageId,
} from "../src/features/adventure/catalog";

import { guardianSong } from "../src/features/adventure/music";
const chapters = [...lessons, ...seasons, ...guardians];

test("Every published adventure can be completed with deterministic hints", () => {
  const seen = new Set<number>();
  const count = new Map<Kind, number>();
  for (const chapter of chapters) {
    for (const p of chapter.stages) {
      let state = begin(p);
      count.set(p.kind, (count.get(p.kind) ?? 0) + 1);
      assert.equal(seen.has(state.board), false);
      seen.add(state.board);
      for (const ps of [p.flowers, p.marks]) {
        assert.equal(ps.length, new Set(ps).size);
        assert.ok(ps.every((c) => cells.includes(c)));
      }
      const hint = solver(p);
      const path = hint(state);
      assert.ok(path && path.length >= 3 && path.length <= 6, p.kind);
      for (const c of path) {
        assert.ok(!cleared(p, state));
        assert.equal(hint(state)?.[0], c);
        const after = step(p, state, c);
        assert.ok(after);
        assert.ok(points(after.board).length < points(state.board).length);
        state = after;
      }
      assert.ok(cleared(p, state));
      assert.deepEqual(hint(state), []);
    }
  }
  assert.equal(seen.size, 89);
  for (const k of Object.keys(rules))
    assert.equal(count.get(k as Kind), k === "rainbow" ? 8 : 9);
});
test("Stage progression survives reloads and repeated clears", () => {
  assert.equal(seasons.length, 8);
  assert.deepEqual(
    guardians.map((g) => g.unlock),
    [25, ...Array.from({ length: 20 }, (_, i) => (i + 1) * 50)],
  );
  let ids: string[] = [];
  for (const chapter of chapters) {
    for (let index = 0; index < chapter.stages.length; index++) {
      assert.ok(!ids.includes(chapter.id));
      ids = JSON.parse(JSON.stringify(complete(ids, chapter, index)));
      assert.ok(ids.includes(stageId(chapter, index)));
      assert.deepEqual(complete(ids, chapter, index), ids);
    }
    assert.ok(ids.includes(chapter.id));
  }
  assert.equal(ids.length, 128);
  assert.ok(ids.every((id) => /^[a-z0-9-]{1,48}$/.test(id)));
});
const puzzle = (kind: Kind, marks: number[], flowers = [10, 14]): Puzzle => ({
  kind,
  marks,
  flowers,
});
test("Mechanic objectives cannot be skipped with a normal finish", () => {
  for (const kind of ["stone", "rainbow", "mirror"] as Kind[]) {
    const p = puzzle(kind, [12]);
    assert.equal(step(p, begin(p), 12), undefined);
  }
  for (const kind of ["ice", "seed", "moon"] as Kind[]) {
    const p = puzzle(kind, [10, 14]);
    assert.ok(sleeping(p, begin(p)) & bit(10));
    assert.equal(step(p, begin(p), 12), undefined);
  }
  for (const kind of ["water", "portal", "butterfly"] as Kind[]) {
    const p = puzzle(kind, [2, 12]);
    assert.ok(!cleared(p, step(p, begin(p), 12)!));
  }
});
test("Power cells, moving goals and synchronized mirror play apply to real transitions", () => {
  const combo = [10, 14, 2, 22, 6];
  const prism = puzzle("rainbow", [12], combo);
  assert.ok(cleared(prism, step(prism, begin(prism), 12)!));
  for (const kind of ["seed", "ice"] as Kind[]) {
    const p = puzzle(kind, [6], combo);
    const after = step(p, begin(p), 12)!;
    assert.equal(sleeping(p, after), 0);
    assert.equal(after.board, mask([12, 6]));
  }
  const moons = puzzle("moon", [0, 4], [10, 14, 0, 4]);
  assert.equal(sleeping(moons, step(moons, begin(moons), 12)!), bit(4));
  const butterfly = puzzle("butterfly", [12, 7, 2], [10, 14, 2]);
  const next = step(butterfly, begin(butterfly), 12)!;
  assert.equal(target(butterfly, next), 7);
  assert.ok(cleared(butterfly, step(butterfly, next, 7)!));
  const portal = puzzle("portal", [12, 4]);
  assert.equal(step(portal, begin(portal), 12)?.board, bit(4));
  const wind = puzzle("wind", [], [10, 14, 4]);
  assert.equal(step(wind, begin(wind), 12)?.board, mask([13, 0]));
  const mirror = puzzle("mirror", [2, 4], [0, 2]);
  const end = step(mirror, begin(mirror), 1)!;
  assert.equal(end.board, bit(1));
  assert.equal(end.other, bit(reflect(1)));
  assert.ok(cleared(mirror, end));
});

test("Guardian prizes and music remain distinct and compatible with legacy checkpoints", () => {
  const old = ["guardian-25-0", "guardian-25-1", "guardian-500"];
  assert.deepEqual(
    guardianRewards(old).map((g) => g.title),
    ["Crystal Phoenix"],
  );
  const all = guardians.map((g) => g.id);
  const rewards = guardianRewards([...all, ...all]);
  assert.equal(new Set(rewards.map((r) => r.seed)).size, 21);
  assert.equal(
    new Set(rewards.map((r) => 8 * ((r.seed >>> 5) % 8) + (r.seed % 8))).size,
    21,
  );
  const songs = guardians.map((g) => guardianSong(g.unlock, 2).notes);
  assert.equal(new Set(songs.map((s) => s.join(","))).size, 21);
  for (const song of songs) assert.equal(song.length, 8);
});
