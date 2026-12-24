// Run from frontend with a foreground release build on one Android device.
// ANDROID_SERIAL selects a device. Keep animating throughout the capture.
// This tests rendered frame durations and sustained render throughput, not
// compositor presentation times. A short/idle trace cannot certify 60 FPS.
const { execFileSync } = require("node:child_process");
const { setTimeout: wait } = require("node:timers/promises");
const { performance } = require("node:perf_hooks");
const budget = Math.ceil(1e9 / 60);
// Allow 1 ms of display timestamp jitter. Even a single skipped vsync on
// a 60 Hz display still exceeds this limit by more than 15 ms.
const gapLimit = budget + 1e6;

function collect(output, frames = new Map()) {
  let columns;
  for (const line of output.split(/\r?\n/)) {
    const row = line.trim().split(",");
    if (row[0] === "---PROFILEDATA---") columns = undefined;
    if (row[0] === "Flags") {
      columns = ["IntendedVsync", "FrameCompleted"].map((name) =>
        row.indexOf(name),
      );
      continue;
    }
    if (!columns || row[0] !== "0") continue;
    const [a, b] = columns.map((i) => row[i]);
    if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) continue;
    const start = BigInt(a),
      end = BigInt(b);
    if (start <= 0n || end <= start || end >= 9223372036854775807n) continue;
    // Polling overlaps dumpsys's circular frame history. For overlapping
    // windows on a single vsync retain the slowest frame only.
    frames.set(start, Math.max(frames.get(start) ?? 0, Number(end - start)));
  }
  return frames;
}
function summarize(frames, seconds) {
  if (!frames.size)
    throw Error(
      "No completed frames. Check the device and foreground BLOOM release build.",
    );
  const samples = [...frames.values()].sort((a, b) => a - b);
  const count = samples.length;
  const p = (n) => +(samples[Math.ceil(n * count) - 1] / 1e6).toFixed(3);
  const slow = samples.filter((ns) => ns > budget).length;
  const throughput = count / seconds;
  // Multiple windows and repeated polls can arrive out of timestamp order.
  // Subtract while still in bigint to preserve precision on long uptimes.
  const starts = [...frames.keys()].sort((a, b) => Number(a - b));
  const span = Number(starts[count - 1] - starts[0]);
  let maxGap = 0;
  let gapsOverBudget = 0;
  for (let i = 1; i < count; i++) {
    const gap = Number(starts[i] - starts[i - 1]);
    maxGap = Math.max(maxGap, gap);
    if (gap > gapLimit) gapsOverBudget++;
  }
  // Sampling can cut through a frame at either edge. Reject short bursts
  // on high-refresh displays and timestamps outside the capture duration.
  const covered = Math.abs(span - seconds * 1e9) <= 2 * gapLimit;
  return {
    seconds: +seconds.toFixed(2),
    // USB transfer time and intentional pauses can both reduce coverage.
    // Without a complete window, report uncertainty separately from jank.
    coverageComplete: covered,
    inconclusive: slow === 0 && gapsOverBudget === 0 && (!covered || seconds < 5),
    spanSeconds: +(span / 1e9).toFixed(4),
    maxGapMs: +(maxGap / 1e6).toFixed(3),
    gapsOverBudget,
    count,
    renderedPerSecond: +throughput.toFixed(2),
    p50Ms: p(0.5),
    p95Ms: p(0.95),
    p99Ms: p(0.99),
    worstMs: p(1),
    overBudget: slow,
    pass:
      seconds >= 5 &&
      throughput >= 59.5 &&
      slow === 0 &&
      gapsOverBudget === 0 &&
      covered,
  };
}
function framePackage(app = "com.spekctrum.bloom") {
  if (!["com.spekctrum.bloom", "com.spekctrum.bloom.frametest"].includes(app))
    throw Error(
      "Invalid BLOOM_FRAME_PACKAGE. Choose com.spekctrum.bloom or com.spekctrum.bloom.frametest.",
    );
  return app;
}
async function main() {
  const app = framePackage(process.env.BLOOM_FRAME_PACKAGE);
  const arg = process.argv[2] ?? "15";
  if (arg === "--help") {
    console.log(
      `node scripts/native-frames.cjs [5–120 seconds, default 15]. Open the ${app} release build and continuously play or scroll during capture. BLOOM_FRAME_PACKAGE selects com.spekctrum.bloom or com.spekctrum.bloom.frametest. Resets this app’s gfxinfo counters. Pass requires at least 59.5 rendered frames/s, no completed frames over 16.667 ms, no intended vsync gaps over 17.667 ms and full coverage within two intervals. Exit 1 for a missed budget, 2 for incomplete coverage or capture errors.`,
    );
    return;
  }
  const seconds = Number(arg);
  if (!Number.isInteger(seconds) || seconds < 5 || seconds > 120)
    throw Error("Choose 5–120 seconds.");
  const adb = (...args) =>
    execFileSync("adb", ["shell", "dumpsys", "gfxinfo", app, ...args], {
      encoding: "utf8",
      timeout: 10000,
      maxBuffer: 8 * 1024 * 1024,
    });
  console.log("Starting in 3 seconds. Keep merging or scrolling continuously.");
  await wait(3000);
  adb("reset");
  const frames = new Map();
  const start = performance.now();
  do {
    await wait(
      Math.min(650, Math.max(0, seconds * 1000 - (performance.now() - start))),
    );
    collect(adb("framestats"), frames);
  } while (performance.now() - start < seconds * 1000);
  const report = summarize(frames, (performance.now() - start) / 1000);
  console.log(JSON.stringify(report, null, 2));
  if (!report.pass) process.exitCode = report.inconclusive ? 2 : 1;
}
module.exports = { collect, summarize, framePackage };
if (require.main === module)
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
