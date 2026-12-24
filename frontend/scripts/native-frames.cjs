// Run from frontend with a foreground release build on one Android device.
// ANDROID_SERIAL selects a device. Keep animating throughout the capture.
// This tests rendered frame durations and sustained render throughput, not
// compositor presentation times. A short/idle trace cannot certify 60 FPS.
const { execFileSync } = require("node:child_process");
const { setTimeout: wait } = require("node:timers/promises");
const { performance } = require("node:perf_hooks");
const app = "com.spekctrum.bloom";
const budget = Math.ceil(1e9 / 60);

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
  return {
    seconds: +seconds.toFixed(2),
    count,
    renderedPerSecond: +throughput.toFixed(2),
    p50Ms: p(0.5),
    p95Ms: p(0.95),
    p99Ms: p(0.99),
    worstMs: p(1),
    overBudget: slow,
    pass: seconds >= 5 && throughput >= 59.5 && slow === 0,
  };
}
async function main() {
  const arg = process.argv[2] ?? "15";
  if (arg === "--help") {
    console.log(
      "node scripts/native-frames.cjs [5–120 seconds, default 15]. Open com.spekctrum.bloom release build, continuously play or scroll during capture. Resets this app’s gfxinfo counters. Pass requires at least 59.5 rendered frames/s and zero completed frames over 16.667 ms. Exit 1 for a missed budget, 2 for capture errors.",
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
  if (!report.pass) process.exitCode = 1;
}
module.exports = { collect, summarize };
if (require.main === module)
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
