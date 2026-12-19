import { mask, solver } from "../engine/puzzle";
import { classic } from "./layouts.json";

// Keep the stream stable across releases. Only search one small board at a time.
export function endless(index: number) {
  let seed = Math.imul(index + 1, 2654435761) >>> 0;
  const size = 6 + (index % 4);
  for (let attempt = 0; attempt < 32; attempt++) {
    const dots = new Set<number>();
    while (dots.size < size) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      dots.add(seed % 25);
    }
    const candidate = mask([...dots]);
    const { cost } = solver()(candidate);
    if (Number.isFinite(cost) && cost >= 3) return candidate;
  }
  return classic[index % 120].board;
}
