import assert from "node:assert/strict";
import test from "node:test";
import { gestures, pools, routines, type Cue } from "../src/content/reactions";

const cues: Cue[] = [
  "idle",
  "hello",
  "pet",
  "merge",
  "combo",
  "win",
  "hint",
  "stuck",
  "undo",
  "restart",
];

test("idle, interaction and puzzle cues reach at least 50 distinct animations", () => {
  const sequences = new Set<string>();
  for (const cue of cues) {
    assert.ok(pools[cue]?.length, `No reactions for ${cue}`);
    // LivingCompanion excludes the previous routine on repeated non-idle cues.
    if (cue !== "idle") {
      assert.ok(new Set(pools[cue]).size >= 2, `No alternative for ${cue}`);
    }
    for (const name of pools[cue]) {
      const beats = routines[name];
      assert.ok(beats?.length, `Missing or empty ${cue} reaction: ${name}`);
      // Renaming a gesture, changing a delay or adding a particle doesn't count.
      sequences.add(
        JSON.stringify(
          beats.map(({ mood, gesture }) => [mood, gestures[gesture]]),
        ),
      );
    }
  }
  assert.ok(sequences.size >= 50, `Only ${sequences.size} distinct animations`);
  assert.deepEqual(
    new Set(cues.flatMap((cue) => pools[cue])),
    new Set(Object.keys(routines)),
  );
});

test("each reaction has playable beats and finishes within seven seconds", () => {
  for (const [name, beats] of Object.entries(routines)) {
    let duration = 0;
    for (const { gesture, mood, ms } of beats) {
      assert.ok(mood?.trim(), `Missing mood in ${name}`);
      assert.ok(
        gestures[gesture]?.length,
        `Missing poses for ${name}: ${gesture}`,
      );
      assert.ok(
        Number.isInteger(ms) && ms >= 100 && ms <= 2500,
        `${name}: ${ms}ms`,
      );
      duration += ms;
    }
    assert.ok(duration > 0 && duration <= 7000, `${name}: ${duration}ms total`);
  }
});

test("poses keep offsets, rotation and stretch within the companion's motion range", () => {
  for (const [gesture, poses] of Object.entries(gestures)) {
    for (const pose of poses) {
      const [x, height, tilt, stretch] = pose;
      const label = `${gesture}: ${pose}`;
      assert.equal(pose.length, 4, label);
      assert.ok(pose.every(Number.isFinite), label);
      assert.ok(Math.abs(x) <= 10 && height >= -10 && height <= 35, label);
      assert.ok(Math.abs(tilt) <= 360, label);
      assert.ok(stretch >= 0.8 && stretch <= 1.2, label);
    }
  }
});
