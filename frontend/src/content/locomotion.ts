import type { CompanionId } from "./companions";
import type { Point } from "./roaming";

export type Intent =
  "explore" | "restless" | "approach" | "celebrate" | "follow" | "play";

type Gait = "sway" | "hop" | "stride" | "swim" | "crawl" | "fly";
type Profile = { gait: Gait; beats: number; lift: number; pace: number };

const profiles: Record<CompanionId, Profile> = {
  pip: { gait: "sway", beats: 2, lift: 0.045, pace: 1.1 },
  mushroom: { gait: "sway", beats: 3, lift: 0.06, pace: 1 },
  acorn: { gait: "hop", beats: 3, lift: 0.068, pace: 0.95 },
  cactus: { gait: "sway", beats: 2, lift: 0.022, pace: 1.35 },
  peach: { gait: "hop", beats: 2, lift: 0.08, pace: 1.1 },
  bunny: { gait: "hop", beats: 2, lift: 0.16, pace: 0.85 },
  fox: { gait: "stride", beats: 3, lift: 0.055, pace: 0.78 },
  cat: { gait: "stride", beats: 2, lift: 0.038, pace: 0.95 },
  panda: { gait: "stride", beats: 2, lift: 0.065, pace: 1.3 },
  bear: { gait: "stride", beats: 3, lift: 0.042, pace: 1.2 },
  frog: { gait: "hop", beats: 1, lift: 0.23, pace: 0.8 },
  axolotl: { gait: "swim", beats: 2, lift: 0.085, pace: 1.15 },
  duck: { gait: "swim", beats: 3, lift: 0.035, pace: 1 },
  turtle: { gait: "crawl", beats: 2, lift: 0.017, pace: 1.65 },
  otter: { gait: "swim", beats: 1, lift: 0.13, pace: 0.84 },
  bee: { gait: "fly", beats: 4, lift: 0.105, pace: 0.74 },
  ladybug: { gait: "crawl", beats: 4, lift: 0.03, pace: 1 },
  butterfly: { gait: "fly", beats: 3, lift: 0.17, pace: 1 },
  owl: { gait: "fly", beats: 1, lift: 0.21, pace: 1.12 },
  chick: { gait: "stride", beats: 4, lift: 0.052, pace: 0.85 },
};

const tau = 2 * Math.PI;
const unit = (v: number) => Math.max(0, Math.min(1, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function wander(
  from: Point,
  recent: Point[],
  reach: number,
  random: () => number,
) {
  // Sweep all directions even when the random source repeats or we're in a corner.
  const heading = random() * tau;
  let best = from,
    score = -1;
  for (let i = 0; i < 8; i++) {
    const angle = heading + (i * tau) / 8;
    const radius = reach * (0.55 + 0.45 * random());
    const candidate = {
      x: unit(from.x + radius * Math.cos(angle)),
      y: unit(from.y + radius * Math.sin(angle)),
    };
    const clearance = Math.min(
      distance(candidate, from),
      ...recent.map((p) => distance(candidate, p)),
    );
    if (clearance > score) {
      score = clearance;
      best = candidate;
    }
  }
  return best;
}

export function createPlanner(random = Math.random) {
  const history = new Map<CompanionId, Point[]>();
  return (id: CompanionId, from: Point, intent: Intent, target?: Point) => {
    const { gait, beats, lift, pace } = profiles[id];
    const quick = intent === "follow" || intent === "approach";
    const lively = intent === "play" || intent === "celebrate";
    const restless = intent === "restless";
    const recent = history.get(id) ?? [];
    const to =
      target ??
      (intent === "celebrate"
        ? from
        : wander(
            from,
            recent,
            (restless ? 0.45 : 0.16) + random() * 0.42,
            random,
          ));
    history.set(id, [...recent.slice(-4), { x: to.x, y: to.y }]);

    const dx = to.x - from.x,
      dy = to.y - from.y;
    const direction = dx < 0 ? -1 : 1;
    const length = distance(from, to);
    const cycles = quick ? 1 : beats + Number(lively);
    const height = lift * (quick ? 0.35 : lively ? 1.45 : 1);
    const steps = 24 + 4 * cycles;
    const frames = Array.from({ length: steps + 1 }, (_, i) => {
      if (i === 0 || i === steps) {
        const { x, y } = i ? to : from;
        return { x, y, tilt: 0, squash: 1 };
      }

      // Reserve a beat at each end for the wind-up and landing.
      const t = i / steps;
      const u = unit((t - 0.1) / 0.8);
      const edge = unit(Math.min(t, 1 - t) / 0.1);
      const compress = Math.sin(Math.PI * edge);
      const envelope = Math.sin(Math.PI * u);
      const phase = tau * cycles * u;
      const wave = Math.sin(phase);
      const bounce = (1 - Math.cos(phase)) / 2;
      let progress = u * u * (3 - 2 * u);
      let x = 0,
        y = 0,
        tilt = 0,
        stretch = 0;
      switch (gait) {
        case "hop":
          progress = u - wave / (tau * cycles);
          y = -height * bounce;
          tilt = 12 * wave;
          stretch = 0.11 * bounce - 0.075 * envelope * (1 - bounce);
          break;
        case "fly":
          y = -height * envelope * (1 + 0.5 * wave);
          x = 0.045 * envelope * wave;
          tilt = 15 * envelope * Math.cos(phase);
          stretch = 0.035 * wave;
          break;
        case "swim":
          y = height * envelope * wave;
          x = -0.04 * envelope * Math.cos(phase);
          tilt = 11 * envelope * Math.cos(phase);
          stretch = 0.045 * wave;
          break;
        case "crawl":
          progress = u - (0.92 * wave) / (tau * cycles);
          y = height * wave;
          tilt = 4 * wave;
          stretch = -0.085 * bounce;
          break;
        case "stride":
          y = -height * bounce;
          tilt = 8 * wave;
          stretch = 0.055 * bounce - 0.04 * envelope;
          break;
        case "sway":
          x = 0.055 * wave * envelope;
          y = -height * bounce;
          tilt = 16 * wave;
          stretch = 0.09 * bounce;
          break;
      }
      return {
        x: unit(from.x + progress * dx + direction * x),
        y: unit(from.y + progress * dy + y),
        tilt: direction * (tilt - 5 * compress),
        squash: 1 + stretch - 0.1 * compress,
      };
    });
    const duration = quick
      ? Math.min(950, 350 + length * (intent === "follow" ? 450 : 600))
      : (750 + length * 1800 + cycles * 100) *
        pace *
        (restless || lively ? 0.8 : 1);
    const pause = quick
      ? 100
      : restless || lively
        ? 180 + random() * 450
        : 500 + random() ** 2 * 2400;
    return { frames, duration: Math.round(duration), pause: Math.round(pause) };
  };
}
