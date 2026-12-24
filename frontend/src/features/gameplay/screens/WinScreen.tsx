import {
  RoamingCompanion,
  VictoryMessage,
} from "../../../components/RoamingCompanion";
import React from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  StyleSheet,
} from "react-native";

import { Btn, s } from "../../../components/controls";
import { Icon, IconName, name } from "../../../components/art";
import { Prize, Laurel } from "../components/Prize";
import { DOCK_HEIGHT } from "../../../components/layout";
import { TOP_BAR_HEIGHT } from "../../../components/TopBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { usePlayer } from "../../symphony/Symphony";
import { DailyCommunity } from "../../community/Community";
import { mix } from "../../../progress/game";
import { milestones } from "../../living/landscape";
import { useSeedDay } from "../../../hooks/useSeedDay";
import { trails, meadow, weekDays } from "../../../content/catalog";
import {
  levelNumber,
  playerLevel,
  openLevel,
} from "../../levelMap/utils/trail";
import { fusionIndex, fusions, peakMerge } from "../../../engine/fusion";
import { meadowMastery } from "../../../progress/mastery";
import { score, shortestMoves } from "../../../progress/score";
import type { ScreenProps } from "../../../hooks/useGame";
export function WinScreen({
  save,
  set,
  user,
  go,
  start,
  details,
  journal,
  reduced,
}: Pick<
  ScreenProps,
  "save" | "set" | "user" | "go" | "start" | "details" | "journal" | "reduced"
>) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available =
    height - insets.top - insets.bottom - DOCK_HEIGHT - TOP_BAR_HEIGHT;
  const compact = available < 686;
  const w = Math.min(width - 28, 470);
  const p = save.current;
  const day = useSeedDay();
  const player = usePlayer();
  const b = save.records[p.key]?.flowers[0];
  if (!b) return <Btn title="Back to puzzle" action={() => start(p)} />;
  const pitch = (path: number[]) =>
    path.map((c) => (c % 5) + (c < 10 ? 5 : 0)).join("");
  const other = save.records[p.key].flowers.find(
    (f) => pitch(f.path) !== pitch(b.path),
  );
  const milestone =
    p.mode === "classic" && save.order.length === p.i + 1
      ? milestones.find(([n]) => n === save.order.length)
      : undefined;
  const shortest = shortestMoves(p);
  const power = peakMerge(p.board, b.path);
  const canShare = ["classic", "daily", "trail"].includes(p.mode);
  const section = Math.floor(p.i / 10);
  const mastery =
    p.mode === "classic" ? meadowMastery(save.records, section) : undefined;
  const daily = p.mode === "daily" || p.mode === "weekly";
  const planted =
    p.mode === "daily"
      ? weekDays(Math.floor(p.i / 7)).filter(
          (q) => q.i <= day && save.records[q.key],
        ).length
      : 0;
  const unlock = section === 0 ? 5 : (section + 1) * 10;
  const numbered = p.mode === "classic" || p.mode === "endless";
  const nextTitle = numbered
    ? "Play level " + playerLevel(save)
    : p.mode === "trail"
      ? "Next trail"
      : daily
        ? "Daily Seed"
        : "Adventure";
  const advance = () =>
    numbered
      ? start(openLevel(playerLevel(save)))
      : p.mode === "trail"
        ? start(
            trails[
              (trails.findIndex((v) => v.key === p.key) + 1) % trails.length
            ],
          )
        : go(daily ? "daily" : "explore");
  const level =
    p.mode === "endless"
      ? "Level " + levelNumber(p) + " · " + p.title
      : p.title;
  const actions: [IconName, string, () => void][] = [
    ["grid", "Level map", () => go("classic")],
    ["hint", "Details", () => details({ p, b })],
  ];
  actions.push(
    ["restart", "Play again", () => start(p)],
    ["sound", "Melody", () => go("symphony")],
    canShare
      ? ["share", "Together", () => go("together")]
      : ["garden", "Garden", () => go("living")],
  );
  const firstCross =
    p.mode === "classic" &&
    save.order.length === 2 &&
    !save.crosses.length &&
    !!save.records["classic/0"] &&
    !!save.records["classic/1"];
  const extra = Number(!!other) + Number(!!milestone) + Number(firstCross);
  const awardHeight = Math.max(
    125,
    Math.min(
      available - extra * 66 - (mastery ? 462 : 436) - (save.pip ? 38 : 0),
      260,
      w * 0.63,
    ),
  );
  return (
    <View
      style={{
        width: w,
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "space-evenly",
        gap: compact ? 6 : 12,
        paddingBottom: compact ? 3 : 14,
      }}
    >
      <View style={{ alignItems: "center", gap: compact ? 4 : 9 }}>
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            minHeight: 40,
            maxWidth: w,
            paddingHorizontal: 45,
            paddingVertical: 7,
          }}
        >
          <Svg
            width="100%"
            height="100%"
            style={{ position: "absolute" }}
            viewBox="0 0 250 40"
            preserveAspectRatio="none"
          >
            <Path
              d="M0 9H39V40H0L11 24ZM250 9H211V40H250L239 24Z"
              fill="#bd4f61"
            />
            <Path d="M23 31L39 40V29ZM227 31L211 40V29Z" fill="#772f55" />
            <Path d="M23 1Q125 -1 227 1V31Q125 28 23 31Z" fill="#ffe09b" />
            <Path d="M23 27Q125 24 227 27V31Q125 28 23 31Z" fill="#f3ae57" />
          </Svg>
          <Text
            style={[
              s.text,
              {
                fontSize: 12,
                letterSpacing: 1.7,
                textTransform: "uppercase",
                color: "#673626",
                paddingBottom: 9,
              },
            ]}
          >
            {level} complete
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          style={[
            styles.display,
            { fontSize: Math.min(w * 0.102, compact ? 33 : 42) },
          ]}
        >
          {name(b.seed)}
        </Text>
      </View>
      <View style={{ width: w }}>
        <Prize
          power={power}
          seed={b.seed}
          width={w}
          height={awardHeight}
          reduced={reduced}
        />
        {save.pip && (
          <View
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              top: 0,
              width: w * 0.205,
            }}
          >
            <RoamingCompanion
              id={save.companion}
              reduced={reduced}

              vertical

              size={Math.min(65, w * 0.155)}
            />
          </View>
        )}
      </View>
      <View style={{ alignItems: "center", gap: compact ? 3 : 6 }}>
        {save.pip && <VictoryMessage />}
        <View style={[s.row, { gap: 12, flexWrap: "nowrap" }]}>
          <Laurel />
          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.display,
              { fontSize: compact ? 29 : 36, color: ink, flexShrink: 1 },
            ]}
          >
            {score(p, b.path.length)} points
          </Text>
          <Laurel right />
        </View>
        <Text style={styles.copy}>
          {b.path.length} {b.path.length === 1 ? "move" : "moves"} ·{" "}
          {b.path.length === shortest
            ? "Shortest route"
            : "Shortest " + shortest}
          {b.guided ? " · Guided" : ""}
        </Text>
        <Text style={[styles.note, { letterSpacing: 1.1 }]}>
          {fusions[fusionIndex(power)]} · {power} flowers
        </Text>
      </View>
      <View
        style={{ width: "100%", alignItems: "center", gap: compact ? 8 : 14 }}
      >
        {mastery ? (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="View meadow mastery and discoveries"
            onPress={() => go("discoveries")}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Text style={[styles.copy, { fontSize: 15 }]}>
              {meadow(section)} · {mastery.gold}/10 gold ›
            </Text>
            <Text style={styles.note}>
              {save.order.length < unlock
                ? unlock -
                  save.order.length +
                  " more to Secret Garden " +
                  (section + 1)
                : "Secret Garden " + (section + 1) + " unlocked"}
            </Text>
          </Pressable>
        ) : (
          <Text style={styles.note}>
            {p.mode === "daily"
              ? planted === 7
                ? "Weekly Bloom unlocked"
                : planted + "/7 planted · Weekly Bloom"
              : p.mode === "secret" || p.mode === "weekly"
                ? "Hybrid added to Treasures"
                : p.title + " saved"}
          </Text>
        )}
        {user && (
          <Text style={styles.note}>
            {journal.error
              ? "Score pending. Retrying…"
              : journal.items.length
                ? "Syncing score…"
                : "Score recorded"}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nextTitle}
          onPress={advance}
          style={({ pressed }) => [
            styles.advance,
            { minHeight: compact ? 50 : 59 },
            pressed && { transform: [{ translateY: 4 }], boxShadow: "none" },
          ]}
        >
          <Text
            style={[
              s.heading,
              { fontSize: 22, flexShrink: 1, fontFamily: "BloomDisplay" },
            ]}
          >
            {nextTitle}
          </Text>
          <Icon icon="next" size={20} />
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          width: "100%",
          paddingTop: 9,
        }}
      >
        {actions.map(([icon, title, action]) => (
          <Pressable
            key={title}
            accessibilityLabel={title}
            accessibilityRole="button"
            onPress={action}
            style={({ pressed }) => ({
              flex: 1,
              gap: 6,
              minHeight: 50,
              alignItems: "center",
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Icon icon={icon} color={ink} size={23} />
            <Text
              style={[styles.note, { color: ink, fontSize: w < 350 ? 10 : 12 }]}
            >
              {title}
            </Text>
          </Pressable>
        ))}
      </View>
      {other && (
        <Btn
          title={
            player.step >= 0
              ? "Stop duet"
              : "Second melody discovered · Play duet"
          }
          icon="sound"
          action={() =>
            player.step >= 0
              ? player.stop()
              : player.perform([b.path, other.path], true)
          }
        />
      )}
      {milestone && (
        <Btn
          title={milestone[1] + " · Visit my garden"}
          icon="garden"
          action={() => go("living")}
        />
      )}
      {firstCross && (
        <Btn
          title="Cross your first two flowers"
          icon="garden"
          action={() => {
            set((prev) => {
              if (
                prev.crosses.length ||
                !prev.records["classic/0"] ||
                !prev.records["classic/1"]
              )
                return prev;
              const seed = mix(
                prev.records["classic/0"].flowers[0].seed,
                prev.records["classic/1"].flowers[0].seed,
              );
              return {
                ...prev,
                crosses: [seed],
                world: {
                  ...prev.world,
                  slots: [
                    seed,
                    ...(prev.world?.slots ?? []).filter((x) => x !== seed),
                  ].slice(0, 5),
                },
              };
            });
            go("living");
          }}
        />
      )}
      {p.mode === "classic" && p.i === 4 && save.order.length === 5 && (
        <Btn
          title="Grow a flower with a friend"
          icon="share"
          action={() => go("together")}
        />
      )}
      {p.mode === "daily" && p.i === day && (
        <>
          <Text style={styles.note}>
            Today’s Bloom · {save.records[p.key].flowers.length} saved solutions
          </Text>
          <DailyCommunity save={save} journal={journal} />
        </>
      )}
    </View>
  );
}
const ink = "#123f35";
const styles = StyleSheet.create({
  display: {
    ...s.heading,
    fontFamily: "BloomDisplay",
    color: ink,
    textShadowColor: "#ffffff88",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 1,
  },
  copy: { ...s.text, color: ink },
  note: { ...s.text, color: "#315646", fontSize: 14 },
  advance: {
    width: "82%",
    maxWidth: 334,
    backgroundColor: "#ffcf58",
    borderRadius: 36,
    borderColor: "#ffea9a",
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    boxShadow: "0 5px 0 #ce782c, 0 9px 0 #375737",
  },
});
