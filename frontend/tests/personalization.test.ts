import test from "node:test";
import assert from "node:assert/strict";
import { createCoach } from "../src/content/coach";
import { normalizePlayerName } from "../src/content/playerName";
import { initial, update } from "../src/progress/game";

test("registration normalizes names and rejects unusable input", () => {
  assert.equal(normalizePlayerName("  Jose\u0301  María "), "José María");
  assert.equal(normalizePlayerName("माया"), "माया");
  assert.equal(normalizePlayerName("O’Neill"), "O’Neill");
  for (const input of [" ", "123", "A\nB", "A".repeat(21)])
    assert.equal(normalizePlayerName(input), undefined);
});

test("Dot greets the player and shares their win", () => {
  const save = { ...initial, companion: "mushroom" as const };
  const coach = createCoach(() => 0, "Maya");
  assert.match(coach.line("home", save, true), /Maya/);
  const solved = update(save, { path: [2, 12], guided: false });
  coach.observe("win", solved);
  assert.match(coach.line("win", solved), /Dot.*Maya/);
  const guest = createCoach(() => 0);
  assert.doesNotMatch(guest.line("home", save, true), /Maya|undefined|teammate/i);
});

test("sad reactions still offer a way forward", () => {
  const coach = createCoach(() => 0, "Maya");
  const stuck = update(
    { ...initial, companion: "mushroom" },
    { path: [7, 11], guided: false },
  );
  const lines = Array.from({ length: 4 }, () => coach.line("game", stuck));
  assert.ok(lines.some((line) => /Dot.*sad/.test(line)));
  for (const line of lines) assert.match(line, /undo|rewind/i);
});
