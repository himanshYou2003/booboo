import test from "node:test";
import assert from "node:assert/strict";
const {
  collect,
  summarize,
  framePackage,
} = require("../scripts/native-frames.cjs");
test("gfxinfo skips flagged, malformed and unfinished records, and deduplicates repeated windows", () => {
  const samples = collect(`---PROFILEDATA---
Flags,IntendedVsync,Vsync,FrameCompleted,
0,20000000000000001,9,20000000015000001,
1,1111,0,13333
0,2222,0,9223372036854775807
0,3333,0,0
0,4444,0,unfinished
---PROFILEDATA---`);
  collect(
    `Flags,FrameTimelineVsyncId,IntendedVsync,FrameCompleted,SwapBuffersCompleted,
0,1,20000000000000001,20000000022000001,9`,
    samples,
  );
  assert.equal(samples.size, 1);
  assert.equal(summarize(samples, 5).worstMs, 22);
  assert.equal(summarize(samples, 5).overBudget, 1);
  assert.throws(() => summarize(new Map(), 5), /No completed/);
});
function trace(hz: number, offset: (i: number) => number = () => 0) {
  const frames = new Map<bigint, number>();
  for (let i = 299; i >= 0; i--) {
    const start =
      20000000000000001n + BigInt(Math.round((i * 1e9) / hz) + offset(i));
    frames.set(start, 7000000);
  }
  return frames;
}
test("Frame gate requires sustained throughput and no budget overruns", () => {
  const frames = trace(60, (i) => (i % 2) * 500000);
  assert.equal(summarize(frames, 5).pass, true);
  assert.equal(summarize(frames, 6).pass, false);
  assert.equal(summarize(frames, 1).pass, false);
  frames.set(20000000000000001n, 17000000);
  assert.equal(summarize(frames, 5).pass, false);
});
test("High-refresh frames cannot hide a stall or truncated activity", () => {
  const pause = summarize(
    trace(75, (i) => (i >= 150 ? 1e9 : 0)),
    5,
  );
  assert.equal(pause.renderedPerSecond, 60);
  assert.equal(pause.maxGapMs, 1013.333);
  assert.equal(pause.gapsOverBudget, 1);
  assert.equal(pause.pass, false);
  const burst = summarize(trace(120), 5);
  assert.equal(burst.gapsOverBudget, 0);
  assert.equal(burst.spanSeconds, 2.4917);
  assert.equal(burst.pass, false);
});
test("Only BLOOM and its isolated frame test package can be selected", () => {
  assert.equal(framePackage(), "com.spekctrum.bloom");
  for (const name of ["com.spekctrum.bloom", "com.spekctrum.bloom.frametest"])
    assert.equal(framePackage(name), name);
  assert.throws(() => framePackage("other.app"), /Invalid BLOOM_FRAME_PACKAGE/);
});

test("USB overhead alone cannot establish a rendering failure", () => {
  const frames = new Map(
    Array.from({ length: 900 }, (_, i) => [BigInt(i) * 16666667n, 10000000]),
  );
  const result = summarize(frames, 15.02);
  assert.equal(result.inconclusive, true);
  assert.equal(result.pass, false);
  assert.equal(result.overBudget, 0);
});
