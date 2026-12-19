import { insight } from "../../../engine/insight";
import { CompanionAction } from "../../../components/RoamingCompanion";
import type { Cue } from "../../../content/reactions";
import { ActionArt } from "../components/ActionArt";
import { levelNumber } from "../../levelMap/utils/trail";
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  Vibration,
  useWindowDimensions,
} from "react-native";
import { Board, PuzzleTip } from "../components/Board";
import { s } from "../../../components/controls";
import { DOCK_HEIGHT } from "../../../components/layout";
import { TOP_BAR_HEIGHT } from "../../../components/TopBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, G } from "react-native-svg";
import { Icon } from "../../../components/art";
import {
  matches,
  points,
  solver,
  y,
  label,
  cells,
  won,
  move,
} from "../../../engine/puzzle";
import { play } from "../../../platform/audio";
import { update, fresh, reconstruct, Run, Save } from "../../../progress/game";
export function PuzzleScreen({
  save,
  set,
  go,
  reduced,
  record,
}: {
  save: Save;
  set: React.Dispatch<React.SetStateAction<Save>>;
  go: (screen: "home" | "help" | "explore" | "classic" | "win") => void;
  reduced: boolean;
  record: (p: Save["current"], r: Run) => void;
}) {
  const { width, height } = useWindowDimensions();
  const p = save.current;
  const reactTo = React.useContext(CompanionAction);
  const keyboardMove = React.useRef(false);
  const [reaction, setReaction] = useState<Cue>("hello");
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [hint, stage] = useState(0);
  const search = useMemo(() => solver(p.target), [p.key]);
  const run = save.runs[p.key] ?? fresh(save, p);
  const { board, states } = reconstruct(p, run);
  const count = run.path.length;

  const insets = useSafeAreaInsets();
  const available =
    height - insets.top - insets.bottom - DOCK_HEIGHT - TOP_BAR_HEIGHT;
  const compact = available < 656;
  const size = Math.floor(
    Math.min(
      width - 32,
      464,
      Math.max(234, available - (compact ? 238 : 301) - (save.pip ? 30 : 0)),
    ),
  );
  const panel = Math.min(width - 16, 490);

  function apply(r: Run) {
    setCelebrate(false);
    stage(0);
    set((prev) => (prev.current.key === p.key ? update(prev, r) : prev));
  }
  function commit(c: number) {
    if (save.sound) play(c, points(matches(board, c)).length >= 4);
    if (save.vibrate) Vibration.vibrate(25);
    apply({ ...run, path: [...run.path, c] });
    setReaction(points(matches(board, c)).length >= 4 ? "combo" : "merge");
    setCelebrate(!reduced);
    if (won(move(board, c), p.target)) {
      record(p, { ...run, path: [...run.path, c] });
      if (save.pip) reactTo({ cue: "win" });
      go("win");
    }
  }
  const stuck = !cells.some((c) => matches(board, c));
  const { next } = hint ? search(board) : { next: -1 };
  const pair = next >= 0 ? points(matches(board, next))[0] : 0;
  const undo =
    hint && next < 0
      ? states
          .slice()
          .reverse()
          .findIndex((b) => search(b).ways)
      : 0;
  const tip = hint
    ? next < 0
      ? "Undo " +
        undo +
        " move" +
        (undo === 1 ? "" : "s") +
        " to find a winning path."
      : hint === 1
        ? "Look for a midpoint in row " + (y(next) + 1) + "."
        : hint === 2
          ? "Pair " + label(pair) + " with " + label(2 * next - pair) + "."
          : "Tap " + label(next) + " to bring them together."
    : stuck
      ? points(board).length === 1
        ? "Wrong finish. Undo and aim for " + label(p.target!) + "."
        : "No pairs left. Undo to try a different path."
      : p.key === "classic/0" && (!count || (count === 1 && run.path[0] === 2))
        ? count
          ? "Tap the center to gather all six."
          : "Tap the gold sprout between the pink flowers."
        : p.target !== undefined
          ? "Finish on the butterfly at " + label(p.target) + "."
          : "Merge opposite pairs until one flower remains.";
  return (
    <View
      style={{
        width: panel,
        alignItems: "center",
        flexGrow: 1,
        justifyContent: "space-between",
        paddingBottom: compact ? 8 : 50,
        gap: compact ? 3 : 10,
      }}
    >
      <View
        style={{ width: "100%", alignItems: "center", gap: compact ? 0 : 6 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Open level map"
          onPress={() => go("classic")}
          style={[
            s.row,
            { minHeight: 44, maxWidth: panel - 88, flexWrap: "nowrap", gap: 6 },
          ]}
        >
          <View style={{ flexShrink: 1 }}>
            {p.mode === "endless" && (
              <Text style={[s.heading, { fontSize: 22 }]}>
                Level {levelNumber(p)}
              </Text>
            )}
            <Text
              style={[
                s.heading,
                {
                  fontFamily: "BloomDisplay",
                  fontSize:
                    p.mode === "endless"
                      ? 14
                      : p.title.length > 10
                        ? 23
                        : compact
                          ? 30
                          : 36,
                },
              ]}
            >
              {p.title}
            </Text>
          </View>
          <Icon icon="down" size={19} />
        </Pressable>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Toggle sound"
          accessibilityState={{ checked: save.sound }}
          onPress={() => set((prev) => ({ ...prev, sound: !prev.sound }))}
          style={({ pressed }) => ({
            position: "absolute",
            right: 0,
            top: 0,
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.5 : 1,
          })}
        >
          <Icon icon={save.sound ? "sound" : "mute"} size={22} />
        </Pressable>
        <View style={[s.row, { gap: 9 }]}>
          <Spray />
          <Text style={[s.text, { letterSpacing: 1.1, fontSize: 15 }]}>
            Moves {count}
          </Text>
          <Spray flip />
        </View>
      </View>
      <View
        style={{ alignItems: "center", width: "100%", gap: compact ? 2 : 13 }}
      >
        <Board
          key={p.key + ":" + run.path.join()}
          {...{
            p,
            run,
            size,
            commit,
            reduced,
            setBusy,
            celebrate,
            keyboardMove,
          }}
          pair={hint === 2 && next >= 0 ? [pair, 2 * next - pair] : []}
          hint={
            next < 0 ? -1 : hint === 1 ? -10 - y(next) : hint === 3 ? next : -2
          }
        />
        <PuzzleTip
          tip={tip}
          lastCell={run.path.at(-1)}
          strategyTip={() => insight(states, search, p.target)}
          reduced={reduced}
          pip={save.pip}
          companion={save.companion}
          cue={hint ? "hint" : stuck ? "stuck" : reaction}
          stage={4 * count + hint}
        />
      </View>
      <View
        style={[s.row, { width: "78%", maxWidth: 340, flexWrap: "nowrap" }]}
      >
        {(["undo", "hint", "restart"] as const).map((icon, i) => (
          <Pressable
            key={icon}
            accessibilityRole="button"
            disabled={busy || (i !== 1 && !count)}
            onPress={() => {
              if (i !== 1) setReaction(i === 0 ? "undo" : "restart");
              if (i === 0) apply({ ...run, path: run.path.slice(0, -1) });
              if (i === 1) {
                stage(Math.min(hint + 1, 3));
                set(update(save, { ...run, guided: true }));
              }
              if (i === 2) apply(fresh(save, p));
            }}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: "center",
              gap: 3,
              paddingVertical: 5,
              transform: [{ scale: pressed ? 0.91 : 1 }],
              opacity: i !== 1 && !count ? 0.69 : 1,
            })}
          >
            <ActionArt icon={icon} />
            <Text style={[s.text, { fontSize: 15 }]}>
              {["Undo", "Hint", "Restart"][i]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Spray({ flip = false }: { flip?: boolean }) {
  return (
    <Svg width={42} height={16} viewBox="0 0 42 16">
      <G transform={flip ? "translate(42 0) scale(-1 1)" : undefined}>
        <Path
          d="M0 9Q19 7 42 10Q14 12 0 9M33 10Q18 11 15 1Q25 0 33 10M24 10Q15 19 8 14Q15 9 24 10"
          fill="#458459"
        />
      </G>
    </Svg>
  );
}
