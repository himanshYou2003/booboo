import { solver, points } from "../engine/puzzle";
import { insight } from "../engine/insight";
import { reconstruct, type Save } from "../progress/game";
import type { Screen } from "../navigation/routes";
import { companionFor } from "./companions";
import { today } from "./catalog";
import { dialogue } from "./chatter";

// Session-local observations only. No dialogue or practice history enters the save.
export function createCoach(random = Math.random, firstName?: string) {
  // Reserve long names for greetings and victories where they have room.
  const longName = firstName && Array.from(firstName).length > 12;
  const address = firstName && !longName ? `, ${firstName}` : "";
  let greeted = false;
  const chat = dialogue(random);
  const recent = new Map<Screen, string[]>();
  let lastPuzzle = "";
  let path: number[] = [];
  let search: ReturnType<typeof solver> | undefined;
  let searchedKey = "";
  let retries = 0;
  let previousBest: number | undefined;
  let lastWin: Save["records"][string] | undefined;
  let celebration = "";
  let taps = 0;
  let lastTap = -Infinity;

  function observe(screen: Screen, save: Save) {
    const { key } = save.current;
    const record = save.records[key];
    if (screen === "game") {
      const next = save.runs[key]?.path ?? [];
      if (key !== lastPuzzle || (record === lastWin && lastWin !== undefined))
        retries = 0;
      else if (next.length < path.length) retries++;
      lastPuzzle = key;
      path = next;
      previousBest = record?.best;
      lastWin = undefined;
    }
    if (screen === "win" && record && record !== lastWin) {
      lastWin = record;
      const moves = record.flowers[0].path.length;
      celebration =
        key === lastPuzzle && previousBest !== undefined && moves < previousBest
          ? "New best!"
          : key === lastPuzzle && retries >= 2
            ? "You did it!"
            : moves === 1
              ? "One move!"
              : moves + " moves!";
    }
  }

  function facts(
    screen: Screen,
    save: Save,
    tap: boolean,
    now: number,
  ): string[] {
    const planted = save.order.length;
    const puzzle = save.current;
    const run = save.runs[puzzle.key];
    const day = today(new Date(now));
    const daily = "daily/" + day;
    const dailyDone = day >= 0 && !!save.records[daily];
    const name = save.world?.nickname || companionFor(save.companion).name;
    switch (screen) {
      case "home": {
        const hour = new Date(now).getHours();
        if (firstName && !greeted) {
          greeted = true;
          if (longName) return [`Hi, ${firstName}!`, `Hey, ${firstName}!`];
          return [
            `Hey, ${firstName}! It’s ${name}.`,
            `Hi, ${firstName}! I missed you.`,
            `What’s up, ${firstName}?`,
          ];
        }
        if (tap && taps >= 3)
          return ["That tickles!", "Catch me!", "Again? Hehe!"];
        if (tap)
          return [
            `You made ${name} smile!`,
            `Boop you back${address}!`,
            `I’m glad you’re here${address}.`,
            `${name} wants a high five!`,
          ];
        if (random() < 0.65) return [];
        return [
          hour < 5
            ? "Still awake?"
            : hour < 12
              ? `Morning${address}!`
              : hour < 18
                ? `How’s your day${address}?`
                : `Evening${address}!`,
        ];
      }
      case "game": {
        // Run only after an idle pause. Cache at most one puzzle's search tree.
        if (!search || searchedKey !== puzzle.key) {
          searchedKey = puzzle.key;
          search = solver(puzzle.target);
        }
        const { board, states } = reconstruct(
          puzzle,
          run ?? { path: [], guided: false },
        );
        const { kind } = insight(states, search, puzzle.target);
        if (kind === "dead")
          return [
            "Undo and retry?",
            `Aw, ${name}’s a little sad. Undo?`,
            `Let’s rewind${address}.`,
            `Undo? I’m with you${address}.`,
          ];
        if (kind === "finish")
          return [
            "One merge away!",
            `Nearly there${address}!`,
            `${name}’s cheering for you!`,
          ];
        if (retries >= 2)
          return [
            "Tap me for help.",
            `Take your time${address}.`,
            `${name}’s still with you.`,
          ];
        const count = points(board).length;
        return [
          ...(puzzle.target !== undefined ? ["Aim for wings!"] : []),
          ...(kind === "combo" ? ["Combo possible!"] : []),
          count + " blooms left",
          "Tap me for help.",
          "Think in pairs!",
          "Take your time.",
        ];
      }
      case "win":
        const praise = firstName
          ? `${celebration} ${name} is so proud of you, ${firstName}!`
          : celebration;
        if (!tap && celebration && !recent.get("win")?.includes(praise))
          return [praise];
        return [
          `You made ${name} so happy!`,
          `We did it${address}!`,
          `${name} loved that last move!`,
          `I knew you could do it${address}!`,
        ];
      case "daily":
        return day < 0
          ? ["Coming soon!"]
          : dailyDone
            ? ["Today’s done!", "Try the archive?"]
            : save.runs[daily]?.path.length
              ? ["Finish today’s?"]
              : ["New seed today!"];
      case "settings":
        return [
          "I’m " + name + "!",
          save.sound ? "Sound is on!" : "Quiet mode!",
          save.vibrate ? "Buzz is on!" : "Buzz is off.",
        ];
      case "explore":
        return [
          ...(dailyDone ? ["Daily done!"] : day >= 0 ? ["Daily awaits!"] : []),
          ...(planted < 5 ? [5 - planted + " to Secret!"] : ["Secret Garden?"]),
        ];
      case "collection":
        return [planted ? planted + " in Classic!" : "Grow a bloom?"];
      case "discoveries":
        return planted < 5
          ? [5 - planted + " to Secret!"]
          : ["Secret unlocked!"];
      case "profile":
        return tap
          ? [`Hi${address}! It’s ${name}.`, `I love our garden${address}!`]
          : [];
      case "stats":
        return [planted ? planted + " planted!" : "Try Classic!"];
      case "treasures":
        return save.night ? ["Moonlit blooms!"] : ["Sunlit blooms!"];
      default:
        return [];
    }
  }

  function line(screen: Screen, save: Save, tap = false, now = Date.now()) {
    if (tap && screen === "home") {
      taps = now - lastTap < 3000 ? taps + 1 : 1;
      lastTap = now;
    }
    const history = recent.get(screen) ?? [];
    const options = facts(screen, save, tap, now);
    // Prefer fresh observations. Never fall back to a generic tip on a dead board.
    const fresh = options.filter((s) => !history.includes(s));
    const choices = fresh.length
      ? fresh
      : screen === "game"
        ? options.filter((s) => s !== history[0])
        : [];
    let text = choices[0];
    if (choices.length) text = choices[Math.floor(random() * choices.length)];
    else {
      do {
        text = chat(screen);
        if (firstName && text === "Hi, friend!") text = `Hi, ${firstName}!`;
      } while (text === history[0]);
    }
    recent.set(screen, [text, ...history.slice(0, 2)]);
    return text;
  }
  return { observe, line };
}
