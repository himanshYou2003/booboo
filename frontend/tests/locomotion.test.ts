import assert from "node:assert/strict";
import test from "node:test";
import { companions } from "../src/content/companions";
import { createPlanner } from "../src/content/locomotion";

type Planner = ReturnType<typeof createPlanner>;
type Point = Parameters<Planner>[1];
const intents = [
  "explore",
  "restless",
  "approach",
  "celebrate",
  "follow",
  "play",
] as const;

function checkJourney(
  { frames, duration, pause }: ReturnType<Planner>,
  from: Point,
  intent: (typeof intents)[number],
  target?: Point,
) {
  assert.ok(
    frames.length >= 12 && frames.length <= 48,
    `${frames.length} frames`,
  );
  assert.ok(Number.isFinite(duration) && duration > 0);
  assert.ok(Number.isFinite(pause) && pause >= 0);
  if (intent === "approach" || intent === "follow")
    assert.ok(
      duration >= 350 && duration <= 950,
      `${intent} took ${duration}ms`,
    );

  const first = frames[0];
  const last = frames[frames.length - 1];
  assert.equal(first.x, from.x);
  assert.equal(first.y, from.y);
  if (target) {
    assert.equal(last.x, target.x);
    assert.equal(last.y, target.y);
  }
  for (const frame of [first, last]) {
    assert.equal(frame.tilt, 0);
    assert.equal(frame.squash, 1);
  }
  for (const { x, y, tilt, squash } of frames) {
    assert.ok(Number.isFinite(x) && x >= 0 && x <= 1, `x=${x}`);
    assert.ok(Number.isFinite(y) && y >= 0 && y <= 1, `y=${y}`);
    assert.ok(Number.isFinite(tilt), `tilt=${tilt}`);
    assert.ok(
      Number.isFinite(squash) && squash >= 0.86 && squash <= 1.14,
      `squash=${squash}`,
    );
  }
  return { x: last.x, y: last.y };
}

function seededRandom() {
  let seed = 1234;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

for (const { id } of companions) {
  test(`${id} stays bounded and settles exactly on explicit targets`, () => {
    for (const roll of [0, 0.5, 1 - Number.EPSILON]) {
      const plan = createPlanner(() => roll);
      for (const intent of intents) {
        for (const from of [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
        ]) {
          for (const target of [
            undefined,
            from,
            { x: 1 - from.x, y: 1 - from.y },
            { x: 0.13, y: 0.79 },
          ]) {
            checkJourney(plan(id, from, intent, target), from, intent, target);
          }
        }
      }
    }
  });

  test(`${id} continues from each landing and varies its exploration`, () => {
    const plan = createPlanner(seededRandom());
    let from = { x: 0.5, y: 0.5 };
    const landings = new Set<string>();
    const durations = new Set<number>();
    const pauses = new Set<number>();
    for (let i = 0; i < 64; i++) {
      const journey = plan(id, from, "explore");
      from = checkJourney(journey, from, "explore");
      landings.add(`${from.x.toFixed(2)},${from.y.toFixed(2)}`);
      durations.add(journey.duration);
      pauses.add(journey.pause);
    }
    assert.ok(landings.size > 4, "too few distinct destinations");
    assert.ok(durations.size > 1, "constant journey duration");
    assert.ok(pauses.size > 1, "constant pause");
  });
}

test("species vary their movement under the same conditions", () => {
  const paths = companions.map(({ id }) => {
    const plan = createPlanner(seededRandom());
    const { frames } = plan(id, { x: 0.5, y: 0.5 }, "explore");
    return JSON.stringify(frames);
  });
  assert.ok(new Set(paths).size > 1);
});
