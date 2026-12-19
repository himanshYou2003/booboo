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
import { label, solver } from "../../../engine/puzzle";
import { trails } from "../../../content/catalog";
import {
  levelNumber,
  playerLevel,
  openLevel,
} from "../../levelMap/utils/trail";
import { score } from "../../../progress/score";
import type { ScreenProps } from "../../../hooks/useGame";
export function WinScreen({
  save,
  user,
  go,
  start,
  details,
  journal,
  reduced,
}: Pick<
  ScreenProps,
  "save" | "user" | "go" | "start" | "details" | "journal" | "reduced"
>) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available =
    height - insets.top - insets.bottom - DOCK_HEIGHT - TOP_BAR_HEIGHT;
  const compact = available < 686;
  const w = Math.min(width - 28, 470);
  const p = save.current;
  const b = save.records[p.key]?.flowers[0];
  if (!b) return <Btn title="Back to puzzle" action={() => start(p)} />;
  const shortest = solver(p.target)(p.board).cost;
  const numbered = p.mode === "classic" || p.mode === "endless";
  const nextTitle = numbered
    ? "Play level " + playerLevel(save)
    : p.mode === "trail"
      ? "Next trail"
      : "Explore";
  const advance = () =>
    numbered
      ? start(openLevel(playerLevel(save)))
      : p.mode === "trail"
        ? start(
            trails[
              (trails.findIndex((v) => v.key === p.key) + 1) % trails.length
            ],
          )
        : go("explore");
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
    ["cup", "Top 50", () => go("ranking")],
  );
  const awardHeight = Math.max(
    125,
    Math.min(available - 436 - (save.pip ? 38 : 0), 260, w * 0.63),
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
        <Prize seed={b.seed} width={w} height={awardHeight} reduced={reduced} />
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
          {b.path.map(label).join(" → ")}
        </Text>
      </View>
      <View
        style={{ width: "100%", alignItems: "center", gap: compact ? 8 : 14 }}
      >
        <Text style={[styles.note, { color: "#17603d", fontSize: 15 }]}>
          {p.mode === "classic"
            ? save.order.length +
              " planted · " +
              (save.order.length < 5
                ? 5 - save.order.length + " more to Secret Garden"
                : "Secret Garden unlocked")
            : p.mode === "secret" || p.mode === "weekly"
              ? "Hybrid added to Treasures"
              : p.title + " saved"}
        </Text>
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
              style={[styles.note, { color: ink, fontSize: w < 340 ? 11 : 13 }]}
            >
              {title}
            </Text>
          </Pressable>
        ))}
      </View>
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
