import test from "node:test";
import assert from "node:assert/strict";
import { MAX_STACK, nextStack, popStack } from "../src/navigation/stack";
import type { Screen } from "../src/navigation/routes";

test("pushing multiple pages pops back one screen at a time", () => {
  let stack: Screen[] = ["home"];
  stack = nextStack(stack, "living");
  stack = nextStack(stack, "market");
  stack = nextStack(stack, "settings");
  assert.deepEqual(stack, ["home", "living", "market", "settings"]);

  stack = popStack(stack);
  assert.deepEqual(stack, ["home", "living", "market"]);

  stack = popStack(stack);
  assert.deepEqual(stack, ["home", "living"]);

  stack = popStack(stack);
  assert.deepEqual(stack, ["home"]);

  // Popping at root stays safely at home.
  stack = popStack(stack);
  assert.deepEqual(stack, ["home"]);
});

test("revisiting an earlier screen pushes instead of collapsing intermediate history", () => {
  let stack: Screen[] = ["home"];
  stack = nextStack(stack, "profile");
  stack = nextStack(stack, "settings");
  stack = nextStack(stack, "market");
  stack = nextStack(stack, "profile");
  assert.deepEqual(stack, ["home", "profile", "settings", "market", "profile"]);

  // Going back once returns to market, not straight to home.
  stack = popStack(stack);
  assert.deepEqual(stack, ["home", "profile", "settings", "market"]);
});

test("launching a new game replaces only top game/win entries and keeps launch screen", () => {
  let stack: Screen[] = ["home"];
  stack = nextStack(stack, "explore");
  stack = nextStack(stack, "classic");
  stack = nextStack(stack, "game");
  stack = nextStack(stack, "win");
  stack = nextStack(stack, "game");
  assert.deepEqual(stack, ["home", "explore", "classic", "game"]);

  // Back from puzzle returns to Level map, then Adventure, then Home.
  stack = popStack(stack);
  assert.deepEqual(stack, ["home", "explore", "classic"]);
  stack = popStack(stack);
  assert.deepEqual(stack, ["home", "explore"]);
});

test("navigating to home resets to root and navigating to current screen is a no-op", () => {
  let stack: Screen[] = ["home", "living", "market"];
  assert.deepEqual(nextStack(stack, "market"), ["home", "living", "market"]);
  assert.deepEqual(nextStack(stack, "home"), ["home"]);
});

test("stack depth is bounded to MAX_STACK while preserving home root", () => {
  let stack: Screen[] = ["home"];
  const cycle: Screen[] = ["living", "market", "profile", "settings", "community"];
  for (let i = 0; i < MAX_STACK + 10; i++) {
    stack = nextStack(stack, cycle[i % cycle.length]);
  }
  assert.equal(stack.length, MAX_STACK);
  assert.equal(stack[0], "home");
});

