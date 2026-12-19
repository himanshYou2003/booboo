// Coordinates are measured in the containing scene, never in screen pixels.
export type Point = { x: number; y: number };

export function habitat(
  _scene: string,
  width: number,
  height: number,
  size: number,
  vertical = false,
  home = 0.5,
) {
  const box = Math.max(size, 44);
  const dx = Math.max(0, width - box),
    dy = Math.max(0, height - box);
  const anchor = Math.max(0, Math.min(1, home));
  const start = {
    x: dx * (vertical ? 0.5 : anchor),
    y: dy * (vertical ? anchor : 0.7),
  };
  return { box, dx, dy, start, vertical };
}

export function excursion(
  area: ReturnType<typeof habitat>,
  from: Point,
  returning: boolean,
  random = Math.random,
) {
  const { box, dx, dy, start } = area;
  const nearby = (origin: Point, radius: number) => {
    function sample(value: number, limit: number) {
      const low = Math.max(0, value - radius);
      return low + random() * (Math.min(limit, value + radius) - low);
    }
    return { x: sample(origin.x, dx), y: sample(origin.y, dy) };
  };

  const roll = random();
  const hop = !returning && roll < 0.3;
  const loop = !returning && roll >= 0.3 && roll < 0.5;
  const drift = !returning && roll >= 0.5 && roll < 0.8;
  const to = returning
    ? start
    : loop
      ? from
      : nearby(from, box * (hop ? 0.55 : drift ? 1.6 : 5));

  // Bounded control points keep the whole cubic inside the habitat.
  let a: Point, b: Point;
  if (hop) {
    const peak = Math.max(
      0,
      Math.min(from.y, to.y) - box * (0.15 + random() * 0.3),
    );
    a = { x: from.x, y: peak };
    b = { x: to.x, y: peak };
  } else if (loop) {
    // Offset each handle along a different axis to enclose a small loop.
    const reach = box * (0.8 + random());
    const offset = (value: number, limit: number) =>
      value < limit / 2
        ? Math.min(limit, value + reach)
        : Math.max(0, value - reach);
    a = { x: offset(from.x, dx), y: from.y };
    b = { x: from.x, y: offset(from.y, dy) };
    if (random() < 0.5) [a, b] = [b, a];
  } else if (returning && from.x === start.x && from.y === start.y) {
    a = b = start;
  } else {
    a = nearby(from, box * 1.5);
    b = nearby(to, box * 1.5);
  }

  const steps = hop ? 12 : 32;
  const frames = [{ ...from, tilt: 0 }];
  let distance = 0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    // Ease into motion and settle at rest, even with linear frame playback.
    const u = t * t * (3 - 2 * t);
    const v = 1 - u;
    const curve = (axis: keyof Point, limit: number) =>
      Math.min(
        limit,
        v ** 3 * from[axis] +
          3 * v * v * u * a[axis] +
          3 * v * u * u * b[axis] +
          u ** 3 * to[axis],
      );
    const x = curve("x", dx);
    const y = curve("y", dy);
    const prev = frames[i - 1];
    distance += Math.hypot(x - prev.x, y - prev.y);
    const tilt = i === steps ? 0 : 8 * Math.tanh((x - prev.x) / 4);
    frames.push({ x, y, tilt });
  }
  const speed = (drift ? 35 : 85) * (0.75 + random() * 0.6);
  const duration = Math.max(650, Math.min(4400, (1000 * distance) / speed));
  const pause = Math.round(200 + random() ** 2 * 3000);
  return { frames, duration, to, pause };
}
