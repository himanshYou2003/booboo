import assert from "node:assert/strict";
import test from "node:test";
import { excursion, habitat, type Point } from "../src/content/roaming";

function near(actual: Point, expected: Point) {
  assert.ok(
    Math.hypot(actual.x - expected.x, actual.y - expected.y) < 1e-8,
    `Expected (${expected.x}, ${expected.y}), got (${actual.x}, ${actual.y})`,
  );
}

for (const [scene, width, height, size, vertical] of [
  ["classic", 66, 48, 30, false],
  ["home", 1024, 320, 96, false],
  ["win", 420, 160, 64, false],
  ["game", 56, 480, 48, true],
] as const) {
  test(`${scene} keeps the entire touch target in bounds and returns home`, () => {
    const area = habitat(scene, width, height, size, vertical, 0.25);
    const box = Math.max(44, size);
    assert.equal(area.box, box);
    const axis = vertical ? "y" : "x";
    const length = (vertical ? height : width) - box;
    assert.equal(area.start[axis], length / 4);
    let from = area.start;
    for (const roll of [0, 0.35, 0.5, 0.999999]) {
      for (const returning of [false, true]) {
        const { frames, duration, to } = excursion(
          area,
          from,
          returning,
          () => roll,
        );
        assert.ok(duration >= 650 && duration <= 4400);
        assert.ok(frames.length >= 2 && frames.length <= 48);
        near(frames[0], from);
        near(frames[frames.length - 1], to);
        if (returning) near(to, area.start);
        assert.equal(frames[0].tilt, 0);
        assert.equal(frames[frames.length - 1].tilt, 0);
        for (const { x, y, tilt } of frames) {
          assert.ok(x >= 0 && x + box <= width, `x=${x}`);
          assert.ok(y >= 0 && y + box <= height, `y=${y}`);
          assert.ok(Number.isFinite(tilt));
        }
        from = to;
      }
    }
  });
}

test("stationary skips still have finite frames for interpolation", () => {
  for (const width of [44, 240]) {
    const area = habitat("classic", width, 44, 32);
    const { frames } = excursion(area, area.start, width > 44, () => 0);
    for (const frame of frames) {
      near(frame, area.start);
      assert.ok(Number.isFinite(frame.tilt));
    }
    assert.ok(frames.length >= 2);
  }
});

function seededRandom() {
  let seed = 1234;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test("scene names never affect motion or rest", () => {
  function sequence(scene: string) {
    const random = seededRandom();
    const area = habitat(scene, 410, 290, 52);
    let from = area.start;
    return Array.from({ length: 24 }, (_, i) => {
      const path = excursion(area, from, i === 23, random);
      from = path.to;
      return path;
    });
  }
  for (const scene of ["home", "classic", "win", "unknown"])
    assert.deepEqual(sequence(scene), sequence("game"));
});

test("a walk mixes short hops, loops, longer curves and varied rests", () => {
  const area = habitat("home", 420, 330, 48);
  const random = seededRandom();
  const rests = new Set<number>();
  const paths = new Set<string>();
  let hops = 0,
    loops = 0,
    curves = 0,
    sameDirection = 0;
  let from = area.start,
    lastDx = 0;
  for (let i = 0; i < 100; i++) {
    const { frames, to, pause } = excursion(area, from, false, random);
    assert.ok(pause > 0 && Number.isFinite(pause));
    rests.add(pause);
    paths.add(JSON.stringify(frames));
    const dx = to.x - from.x,
      dy = to.y - from.y;
    if (dx * lastDx > 0) sameDirection++;
    lastDx = dx;
    const distance = Math.hypot(dx, dy);
    if (
      distance === 0 &&
      frames.some((f) => Math.hypot(f.x - from.x, f.y - from.y) > 8)
    )
      loops++;
    if (
      distance > 0 &&
      distance < 40 &&
      frames.some((f) => f.y < Math.min(from.y, to.y) - 3)
    )
      hops++;
    if (
      distance > 60 &&
      frames.some(
        (f) =>
          Math.abs((f.x - from.x) * dy - (f.y - from.y) * dx) / distance > 5,
      )
    )
      curves++;
    for (const { x, y } of frames) {
      assert.ok(x >= 0 && x <= area.dx);
      assert.ok(y >= 0 && y <= area.dy);
    }
    from = to;
  }
  assert.ok(hops >= 3 && loops >= 3 && curves >= 3);
  assert.ok(sameDirection >= 5);
  assert.ok(rests.size > 50);
  assert.equal(paths.size, 100);
});
