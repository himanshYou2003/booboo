import test from "node:test";
import assert from "node:assert/strict";
const { collect, summarize } = require("../scripts/native-frames.cjs");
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
test("Frame gate requires sustained throughput and no budget overruns", () => {
  const frames = new Map(
    Array.from({ length: 300 }, (_, i) => [BigInt(i + 1), 16000000]),
  );
  assert.equal(summarize(frames, 5).pass, true);
  assert.equal(summarize(frames, 6).pass, false);
  assert.equal(summarize(frames, 1).pass, false);
  frames.set(4n, 17000000);
  assert.equal(summarize(frames, 5).pass, false);
});
