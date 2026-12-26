import type { Screen } from "./routes";

export const MAX_STACK = 32;

/**
 * Compute the next navigation stack when transitioning to `target`.
 *
 * - Always pushes step-by-step so pressing Back steps back exactly one page
 *   at a time instead of collapsing intermediate pages.
 * - Navigating to `"home"` explicitly resets to the root `["home"]`.
 * - Launching `"game"` replaces only an immediately preceding `"game"` or
 *   `"win"` on top of the stack so Back from a puzzle returns to its launch
 *   screen (e.g. Level map, Daily Seed, Adventure) rather than a stale board.
 * - Bounds stack depth to `MAX_STACK` while preserving `"home"` at index 0.
 */
export function nextStack(stack: readonly Screen[], target: Screen): Screen[] {
  const current = stack[stack.length - 1];
  if (current === target) return [...stack];

  if (target === "home") return ["home"];

  let base: Screen[];
  if (target === "game") {
    base = [...stack];
    while (
      base.length > 1 &&
      (base[base.length - 1] === "game" || base[base.length - 1] === "win")
    ) {
      base.pop();
    }
  } else {
    base = stack.length ? [...stack] : ["home"];
  }

  const next = [...base, target];
  if (next.length > MAX_STACK) {
    // Keep root "home" at index 0 and retain the most recent (MAX_STACK - 1) entries.
    return [next[0], ...next.slice(next.length - (MAX_STACK - 1))];
  }
  return next;
}

/**
 * Pop exactly one page from the stack, never emptying below `["home"]`.
 */
export function popStack(stack: readonly Screen[]): Screen[] {
  if (stack.length <= 1) return ["home"];
  return stack.slice(0, -1);
}

