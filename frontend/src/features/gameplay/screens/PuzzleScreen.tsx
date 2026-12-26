import { goalText } from "../../trophies/collections";
import { recordMetric } from "../../../progress/metrics";
import { legendaryOpening, collectSun } from "../../../engine/legendary";
import { classic } from "../../../content/catalog";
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
  Platform,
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
import { play, prepare } from "../../../platform/audio";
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
  React.useEffect(() => {
    if (save.sound) return prepare();
  }, [save.sound]);
  const p = save.current;
  const reactTo = React.useContext(CompanionAction);
  const keyboardMove = React.useRef(false);
  const [reaction, setReaction] = useState<Cue>("hello");
  const [hint, stage] = useState(0);
  const search = useMemo(() => solver(p.target), [p.key]);
  const run = save.runs[p.key] ?? fresh(save, p);
  const { board, states } = reconstruct(p, run);
  const count = run.path.length;
  const goal = p.mode==="classic" ? save.world?.trophyGoals?.find(g=>g.level===p.i+1) : undefined;
  const offPattern = goal && !goal.mask && run.path.some((cell,i)=>points(matches(states[i],cell)).length!==goal.counts[i]);
  const opening = useMemo(() => legendaryOpening(p), [p]);
  const [skip, skipOpening] = useState(false);
  const [gathered, markGathered] = useState(false);
  const bonus =
    opening && !count && !skip && !save.world?.stages?.includes(opening.id)
      ? opening
      : undefined;
  const suns =
    save.world?.stages?.filter((id) => id.startsWith("sun-")).length ?? 0;

  const insets = useSafeAreaInsets();
  const available =
    height - insets.top - insets.bottom - DOCK_HEIGHT - TOP_BAR_HEIGHT;
  const compact = available < 656;
  const size = Math.floor(
    Math.min(
      width - 32,
      464,
      Math.max(234, available - (goal ? 38 : 0) - (compact ? 238 : 301) - (save.pip ? 30 : 0)),
    ),
  );
  const panel = Math.min(width - 16, 490);

  function apply(r: Run) {
    stage(0);
    set((prev) => (prev.current.key === p.key ? update(prev, r) : prev));
  }
  function commit(c: number) {
    const power = points(matches(bonus?.board ?? board, c)).length;
    const combo = power >= 4;
    if (save.sound) {
      // Native player allocation for a chord can otherwise delay the landing.
      // Web Audio needs the original user gesture to unlock its context.
      if (Platform.OS === "web") play(c, combo, power >= 8, power);
      else requestAnimationFrame(() => play(c, combo, power >= 8, power));
    }
    if (save.vibrate) Vibration.vibrate(Math.min(44, 8 + power * 4));
    if (bonus) {
      set((prev) => collectSun(prev, p, c));
      setReaction("combo");
      markGathered(true);
      return;
    }
    const nextRun = { ...run, path: [...run.path, c] };
    apply(nextRun);
    setReaction(combo ? "combo" : "merge");
    if (won(move(board, c), p.target)) {
      if (p.mode === "classic" && !save.records[p.key]) {
        if (p.i === 0) recordMetric("firstLevel");
        if (p.i === 9) recordMetric("firstMeadow");
      }
      record(p, nextRun);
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
  const tip = bonus
    ? "Tap the gold sprout at " +
      label(bonus.centre) +
      " to fuse five pairs. This move is free."
    : gathered && !count && !hint
      ? "Legendary Bloom! Your garden gained a sun."
      : hint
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
          : goal ? (offPattern ? "Different pattern. Undo to try again or finish your own way." : goal.mask ? "Bring these flowers together on your final move." : "Match the merge counts in order, then land on the goal.")
          : p.key === "classic/0" &&
              (!count || (count === 1 && run.path[0] === 2))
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
          {bonus ? (
            <Text style={[s.text, { color: "#804302", fontSize: 14 }]}>
              ★ Legendary Bloom
            </Text>
          ) : gathered && !count ? (
            <Text style={s.text}>★ {suns} collected</Text>
          ) : (
            p.mode === "classic" && (
              <Text style={[s.text, { fontSize: 14 }]}>
                · Gold in {classic[p.i].shortest}
              </Text>
            )
          )}
          <Spray flip />
        </View>
      </View>
      <View
        style={{ alignItems: "center", width: "100%", gap: compact ? 2 : 13 }}
      >
        {goal && !bonus && (
          <Text accessibilityLiveRegion="polite" style={[s.text,{color:offPattern?"#872c23":"#174d34",backgroundColor:"#fff6cf",borderRadius:12,paddingHorizontal:10,paddingVertical:4,fontSize:14}]}>
            {goal.mask?"Final shape":"Target"} · {goalText(goal)}
            {offPattern?" · Off pattern":""}
          </Text>
        )}
        <Board
          key={p.key}
          {...{
            run,
            size,
            commit,
            reduced,
            keyboardMove,
          }}
          p={bonus ? { ...p, board: bonus.board } : p}
          opening={bonus?.centre}
          pair={hint === 2 && next >= 0 ? [pair, 2 * next - pair] : []}
          hint={
            next < 0 ? -1 : hint === 1 ? -10 - y(next) : hint === 3 ? next : -2
          }
        />
        <PuzzleTip
          tip={tip}
          lastCell={run.path.at(-1)}
          strategyTip={() =>
            bonus
              ? { kind: "combo", tip, undo: 0 }
              : insight(states, search, p.target)
          }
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
        {bonus ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => skipOpening(true)}
            style={({ pressed }) => ({
              paddingHorizontal: 20,
              paddingVertical: 13,
              borderRadius: 26,
              backgroundColor: pressed ? "#fee198" : "#fff8de",
              borderColor: "#996428",
              borderWidth: 1.5,
            })}
          >
            <Text style={s.text}>Skip bonus · Play level</Text>
          </Pressable>
        ) : (
          (["undo", "hint", "restart"] as const).map((icon, i) => (
            <Pressable
              key={icon}
              accessibilityRole="button"
              disabled={i !== 1 && !count}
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
          ))
        )}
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
