import { levelNumber } from "../../levelMap/utils/trail";
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  Vibration,
  useWindowDimensions,
} from "react-native";
import { Board } from "../components/Board";
import { Btn, s } from "../../../components/controls";
import { cream, Icon } from "../../../components/art";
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
  go: (screen: "garden" | "help" | "explore" | "classic" | "win") => void;
  reduced: boolean;
  record: (p: Save["current"], r: Run) => void;
}) {
  const { width, height } = useWindowDimensions();
  const p = save.current;
  const [hint, stage] = useState(0);
  const search = useMemo(() => solver(p.target), [p.key]);
  const run = save.runs[p.key] ?? fresh(save, p);
  const { board, states } = reconstruct(p, run);
  const count = run.path.length;

  const compact = height < 740;
  const size = Math.floor(
    Math.min(width - 56, 426, Math.max(242, height - (compact ? 363 : 408))),
  );
  const panel = size + 32;

  function apply(r: Run) {
    stage(0);
    set((prev) => (prev.current.key === p.key ? update(prev, r) : prev));
  }
  function commit(c: number) {
    if (save.sound) play(c, points(matches(board, c)).length >= 4);
    if (save.vibrate) Vibration.vibrate(25);
    apply({ ...run, path: [...run.path, c] });
    if (won(move(board, c), p.target)) {
      record(p, { ...run, path: [...run.path, c] });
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
          : "Tap the ring between the pink flowers."
        : p.target !== undefined
          ? "Finish on the butterfly at " + label(p.target) + "."
          : "Merge opposite pairs until one flower remains.";
  return (
    <>
      <View
        style={{
          width: panel,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Btn
          icon="grid"
          style={s.circle}
          access="Explore"
          action={() => go("explore")}
        />
        <Text
          style={[
            s.heading,
            {
              fontSize: Math.min(40, panel * 0.094),
              letterSpacing: 2,
              backgroundColor: "#fffdf1f5",
              paddingHorizontal: 14,
              paddingVertical: 4,
              borderRadius: 28,
              overflow: "hidden",
            },
          ]}
        >
          BLOOM
        </Text>
        <View style={s.row}>
          {panel >= 327 && (
            <Btn
              icon={save.sound ? "sound" : "mute"}
              access="Toggle sound"
              style={s.circle}
              action={() => set({ ...save, sound: !save.sound })}
            />
          )}
          <Btn
            icon="help"
            access="Field notes"
            style={s.circle}
            action={() => go("help")}
          />
        </View>
      </View>
      <View
        style={[
          s.panel,
          {
            width: panel,
            gap: compact ? 6 : 12,
            paddingTop: compact ? 10 : 17,
          },
        ]}
      >
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 7,
            borderBottomColor: "#dce4cd",
            borderBottomWidth: 1,
            paddingBottom: 10,
          }}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => go("classic")}
            style={[s.row, { gap: 4 }]}
          >
            <View>
              {p.mode === "endless" && (
                <Text style={[s.heading, { fontSize: 20 }]}>
                  Level {levelNumber(p)}
                </Text>
              )}
              <Text
                style={[
                  s.heading,
                  {
                    fontSize:
                      p.mode === "endless" ? 13 : p.title.length > 10 ? 19 : 27,
                  },
                ]}
              >
                {p.title}
              </Text>
            </View>
            <Icon icon="down" size={17} />
          </Pressable>
          <Text style={[s.text, { color: "#527562", fontSize: 15 }]}>
            Moves {count}
          </Text>
        </View>
        <Board
          key={p.key + ":" + run.path.join()}
          {...{ p, run, size, commit, tip, reduced }}
          pip={save.pip}
          pair={hint === 2 && next >= 0 ? [pair, 2 * next - pair] : []}
          hint={
            next < 0 ? -1 : hint === 1 ? -10 - y(next) : hint === 3 ? next : -2
          }
        />
      </View>
      <View
        style={[
          s.row,
          {
            width: panel,
            gap: 0,
            backgroundColor: cream,
            borderRadius: 28,
            boxShadow: "0 4px 10px #183d3933",
            paddingVertical: compact ? 4 : 9,
          },
        ]}
      >
        {(["undo", "hint", "restart"] as const).map((icon, i) => (
          <Pressable
            key={icon}
            accessibilityRole="button"
            disabled={i !== 1 && !count}
            onPress={() => {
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
              borderLeftWidth: i ? 1 : 0,
              borderColor: "#d5dec6",
              opacity: pressed ? 0.6 : i !== 1 && !count ? 0.52 : 1,
            })}
          >
            <Icon icon={icon} />
            <Text style={[s.text, { fontSize: 14 }]}>
              {["Undo", "Hint", "Restart"][i]}
            </Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}
