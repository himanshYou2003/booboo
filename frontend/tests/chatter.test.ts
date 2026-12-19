import assert from "node:assert/strict";
import test from "node:test";
import { dialogue, messages } from "../src/content/chatter";
import { screens } from "../src/navigation/routes";

test("every screen has its own lines and home includes a casual greeting", () => {
  assert.deepEqual(new Set(Object.keys(messages)), new Set(screens));
  assert.ok(messages.home.includes("What’s up?"));

  const seen = new Set<string>();
  for (const screen of screens) {
    assert.ok(messages[screen].length >= 2, `Too few lines for ${screen}`);
    for (const line of messages[screen]) {
      assert.ok(line.trim(), `Blank line on ${screen}`);
      assert.ok(!seen.has(line), `Duplicate line on ${screen}: ${line}`);
      seen.add(line);
    }
  }
});

for (const screen of screens) {
  test(`${screen} uses every line once per cycle and avoids a repeat on refill`, () => {
    const pool = messages[screen];
    const expected = new Set(pool);
    let roll = 0;
    const say = dialogue(() => roll);
    const drawCycle = () => pool.map(() => say(screen));
    const first = drawCycle();
    assert.deepEqual(new Set(first), expected);

    // After drawing from the front, target the previous last line at refill.
    roll = 0.999999;
    const second = drawCycle();
    assert.notEqual(second[0], first[first.length - 1]);
    assert.deepEqual(new Set(second), expected);
  });
}

test("switching screens and interleaving sessions preserve each rotation", () => {
  const mixed = dialogue(() => 0);
  const isolated = screens.map((screen) => ({
    screen,
    say: dialogue(() => 0),
  }));
  const longest = Math.max(...screens.map((screen) => messages[screen].length));
  for (let i = 0; i <= longest; i++) {
    for (const { screen, say } of isolated) {
      assert.equal(mixed(screen), say(screen), `${screen} draw ${i + 1}`);
    }
  }
});
