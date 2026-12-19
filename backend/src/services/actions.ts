import type { Action } from "../models";
import { requireValid, unlocked, resolve } from "../validators/progress";
import {
  Save,
  update,
  fresh,
  reconstruct,
  solver,
  matches,
  points,
  y,
  campaign,
  mix,
} from "../engine/domain";
export function apply(s: Save, command: Action): { save: Save; hint?: object } {
  const p = s.current;
  if (
    command.type !== "open" &&
    command.type !== "settings" &&
    command.type !== "cross"
  )
    unlocked(s, p);
  const run = s.runs[p.key] ?? fresh(s, p);
  const { board, states } = reconstruct(p, run);
  switch (command.type) {
    case "open": {
      const current = resolve(command.key);
      unlocked(s, current);
      return { save: { ...s, current } };
    }
    case "move":
      requireValid(matches(board, command.cell), "Choose a legal midpoint");
      return { save: update(s, { ...run, path: [...run.path, command.cell] }) };
    case "undo":
      requireValid(run.path.length, "Nothing to undo");
      return { save: update(s, { ...run, path: run.path.slice(0, -1) }) };
    case "restart":
      return { save: update(s, fresh(s, p)) };
    case "hint": {
      const search = solver(p.target);
      const { next } = search(board);
      const a = points(matches(board, next))[0];
      const hint =
        next < 0
          ? { undo: states.reverse().findIndex((b) => search(b).ways) }
          : command.stage === 1
            ? { row: y(next) + 1 }
            : command.stage === 2
              ? { pair: [a, 2 * next - a] }
              : { cell: next };
      return { save: update(s, { ...run, guided: true }), hint };
    }
    case "settings":
      requireValid(
        !command.values.night || s.order.length >= 3,
        "Moonlight is locked",
      );
      return { save: { ...s, ...command.values } };
    case "cross": {
      const [a, b] = [
        s.order.indexOf(command.first),
        s.order.indexOf(command.second),
      ].sort((a, b) => a - b);
      requireValid(
        a >= 0 && a !== b && Math.floor(a / 10) === Math.floor(b / 10),
        "Select two plants from the same meadow",
      );
      const seed = (n: number) =>
        s.records[campaign[s.order[n]].key].flowers[0].seed;
      const cross = mix(seed(a), seed(b));
      return {
        save: {
          ...s,
          crosses: [cross, ...s.crosses.filter((v) => v !== cross)],
        },
      };
    }
  }
}
