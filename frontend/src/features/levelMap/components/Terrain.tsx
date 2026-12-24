import { MapInvitation } from "../../../components/RoamingCompanion";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlatSvg } from "../../../components/FlatSvg";
import { Circle, G, Path } from "react-native-svg";
import { MapCompanion } from "./MapCompanion";
import { meadowArt } from "./Meadow";
import { Flower } from "../../../components/art";
import { s } from "../../../components/controls";
import { t } from "../../../components/theme";
import type { Save } from "../../../progress/game";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import { levelKey, sectionStart, region, lastLevel } from "../utils/trail";

const positions = [
  0.49, 0.685, 0.62, 0.39, 0.295, 0.47, 0.69, 0.645, 0.42, 0.305,
];
const colors = {
  focus: "#ff816f",
  played: t.forest,
  locked: "#dce5e6",
};
type State = keyof typeof colors;
const xFor = (section: number, i: number) =>
  section % 2 ? 1 - positions[i] : positions[i];

function road(section: number, width: number, step: number, height: number) {
  const line = positions.map((_, i) => [
    xFor(section, i) * width,
    height - step * (i + 0.88),
  ]);
  const points = [
    [width * 0.5, section === 0 ? height - step * 0.7 : height + 14],
    ...line,
    [width * 0.5, -12],
  ];
  let d = "M" + points[0].join(" ");
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      prev = points[i - 2] ?? a,
      next = points[i + 1] ?? b;
    d +=
      " C" +
      [
        a[0] + (b[0] - prev[0]) / 6,
        a[1] + (b[1] - prev[1]) / 6,
        b[0] - (next[0] - a[0]) / 6,
        b[1] - (next[1] - a[1]) / 6,
        ...b,
      ].join(" ");
  }
  return d;
}

function Marker({ left, reduced }: { left: boolean; reduced: boolean }) {
  const bob = useSharedValue(0);
  React.useEffect(() => {
    if (!reduced) {
      bob.value = -3;
      bob.value = withRepeat(withTiming(3, { duration: 900 }), -1, true);
    } else bob.value = 0;
    return () => cancelAnimation(bob);
  }, [bob, reduced]);
  const movement = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }],
  }));
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          top: 7,
          ...(left ? { right: "95%" } : { left: "95%" }),
          alignItems: "center",
        },
        movement,
      ]}
    >
      <View
        style={{
          marginTop: -3,
          backgroundColor: t.deep,
          borderRadius: 14,
          paddingVertical: 3,
          paddingHorizontal: 11,
          borderWidth: 1.5,
          borderColor: t.paper,
        }}
      >
        <Text style={{ color: t.paper, fontFamily: t.body, fontSize: 12 }}>
          PLAY
        </Text>
      </View>
    </Animated.View>
  );
}

const lockArt = (
  <G>
    <Circle
      cx={14}
      cy={14}
      r={13}
      fill="#374f60"
      stroke={t.paper}
      strokeWidth={2}
    />
    <Path
      d="M10 13V10a4 4 0 0 1 8 0v3"
      stroke={t.paper}
      strokeWidth={2.5}
      fill="none"
    />
    <Path
      d="M7 14Q7 12 9 12H19Q21 12 21 14V19Q21 21 19 21H9Q7 21 7 19Z"
      fill="#ffe279"
    />
    <Circle cx={14} cy={16.5} r={1.6} fill="#374f60" />
  </G>
);

function stoneSize(step: number, i: number, highlighted: boolean) {
  return Math.round(step * (highlighted ? 1.08 : i === 9 ? 1 : 0.9));
}

// Six repeating meadow/road combinations cover the entire trail after
// the starting section. Only uniform locked sections bake in the markers.
const Scenery = React.memo(function Scenery({
  section,
  width,
  height,
  step,
  locked,
}: {
  section: number;
  width: number;
  height: number;
  step: number;
  locked: boolean;
}) {
  const d = road(section, width, step, height);
  const stroke = width * 0.068;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <FlatSvg
        width={width}
        height={height}
        cacheKey={`trail:${section === 0 ? "start" : section % 6}:${locked}`}
      >
        {meadowArt(width, height, section)}
        <G fill="none" strokeLinecap="round">
          <Path d={d} stroke="#fff8dc" strokeWidth={stroke + 5} />
          <Path d={d} stroke="#ffe39c" strokeWidth={stroke} />
          <Path d={d} stroke="#fff8ce" strokeWidth={4} strokeDasharray="4 12" />
        </G>
        {locked &&
          positions.map((_, i) => {
            const size = stoneSize(step, i, false);
            const x = width * xFor(section, i);
            const y = height - step * (i + 0.88);
            return (
              <G
                key={i}
                transform={`translate(${x} ${y}) scale(${size / 100})`}
              >
                <Circle
                  r={39}
                  fill={colors.locked}
                  stroke="#496577"
                  strokeWidth={3}
                />
                <G transform="translate(10 10) scale(1.42857143)">{lockArt}</G>
              </G>
            );
          })}
      </FlatSvg>
    </View>
  );
});

function Stone({
  level,
  state,
  size,
  badge,
}: {
  level: number;
  state: State;
  size: number;
  badge?: number;
}) {
  const focus = state === "focus";
  const text = String(level);
  return (
    <>
      <FlatSvg
        sprite
        cacheKey={"stone:" + state}
        width={size}
        height={size}
        viewBox="0 0 100 100"
      >
        {focus && (
          <Path
            fill="#ffdf65"
            stroke={t.paper}
            strokeWidth={3}
            d="M32 15Q50 -9 68 15Q97 11 94 40Q110 61 84 74Q78 99 50 89Q22 99 16 74Q-10 61 6 40Q3 11 32 15Z"
          />
        )}
        <Circle
          cx={50}
          cy={50}
          r={focus ? 37 : 39}
          fill={colors[state]}
          stroke={
            state === "played"
              ? t.paper
              : state === "locked"
                ? "#496577"
                : t.forest
          }
          strokeWidth={3}
        />
      </FlatSvg>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: size * 0.16,
          },
        ]}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontFamily: t.title,
            color: state === "played" ? t.paper : t.deep,
            fontSize: size * Math.min(0.38, 1.02 / text.length),
          }}
        >
          {text}
        </Text>
      </View>
      {badge !== undefined ? (
        <View
          style={{
            position: "absolute",
            right: -3,
            bottom: 3,
            backgroundColor: t.paper,
            borderRadius: 24,
            padding: 1,
          }}
        >
          <Flower size={size * 0.39} seed={badge} layer />
        </View>
      ) : state === "locked" ? (
        <View style={{ position: "absolute", right: 0, bottom: 0 }}>
          <FlatSvg
            sprite
            cacheKey="lock"
            width={size * 0.4}
            height={size * 0.4}
            viewBox="0 0 28 28"
          >
            {lockArt}
          </FlatSvg>
        </View>
      ) : null}
    </>
  );
}
export type SectionProps = {
  section: number;
  width: number;
  height: number;
  step: number;
  save: Save;
  focus: number;
  current: number;
  companionLevel?: number;
  reduced: boolean;
  onPlay: (n: number) => void;
};
export const Terrain = React.memo(function Terrain({
  section,
  width,
  height,
  step,
  save,
  focus,
  current,
  companionLevel,
  reduced,
  onPlay,
}: SectionProps) {
  const [preferRight] = React.useState(() => Math.random() < 0.5);
  const first = sectionStart(section);

  // Restored saves may have isolated wins beyond the current level.
  const plainLocked =
    first > current &&
    first + positions.length - 1 <= lastLevel &&
    (focus < first || focus >= first + positions.length) &&
    positions.every((_, i) => !save.records[levelKey(first + i)]);
  return (
    <View
      style={{ width, height, overflow: "hidden", backgroundColor: "#bee88c" }}
    >
      <Scenery {...{ section, width, height, step }} locked={plainLocked} />
      {positions.map((_, i) => {
        const level = first + i;
        if (level > lastLevel) return null;
        const key = levelKey(level),
          flower = save.records[key]?.flowers[0];
        const locked = level > current && !save.records[key];
        const state: State = locked
          ? "locked"
          : level === current
            ? "focus"
            : "played";
        const x = width * xFor(section, i);
        const size = stoneSize(step, i, level === current || level === focus);
        const centerY = step * (i + 0.88);
        // Perch on either flank when both have space for a short invitation.
        const onRight =
          level === companionLevel
            ? Math.min(x, width - x) > size / 2 + 86
              ? preferRight
              : x < width / 2
            : x > width * 0.5;
        return (
          <React.Fragment key={key}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={"Level " + level}
              accessibilityValue={{
                text: locked
                  ? "Locked"
                  : save.records[key]
                    ? "Completed"
                    : "Current level",
              }}
              accessibilityHint={
                locked
                  ? "Finish level " +
                    current +
                    " first. Shows how to return there."
                  : save.records[key]
                    ? "Replay. Best " + save.records[key].best + " moves"
                    : "Play level"
              }
              onPress={() => onPlay(level)}
              style={({ pressed }) => ({
                position: "absolute",
                width: size,
                height: size,
                bottom: centerY - size * 0.5,
                left: x - size / 2,
                transform: [
                  { translateY: pressed ? 5 : 0 },
                  { scale: pressed ? 0.94 : 1 },
                ],
                alignItems: "center",
                justifyContent: "center",
              })}
            >
              {plainLocked ? (
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    fontFamily: t.title,
                    color: t.deep,
                    width: size * 0.68,
                    textAlign: "center",
                    fontSize:
                      size * Math.min(0.38, 1.02 / String(level).length),
                  }}
                >
                  {level}
                </Text>
              ) : (
                <View
                  pointerEvents="none"
                  style={{ width: size, height: size, alignItems: "center" }}
                >
                  {level === focus && level !== current && (
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        {
                          borderWidth: 4,
                          borderRadius: size / 2,
                          borderColor: "#ffdf65",
                        },
                      ]}
                    />
                  )}
                  <Stone {...{ level, state, size }} badge={flower?.seed} />
                  {level === current && level !== companionLevel && (
                    <Marker reduced={reduced} left={onRight} />
                  )}
                </View>
              )}
            </Pressable>
            {level === companionLevel && (
              <View
                pointerEvents="box-none"
                style={{
                  position: "absolute",
                  bottom: centerY - 31,
                  ...(onRight
                    ? { left: x + size / 2 + 6 }
                    : { right: width - x + size / 2 + 6 }),
                }}
              >
                <MapCompanion
                  save={save}
                  reduced={reduced}
                  width={80}
                  height={44}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={"Play level " + level}
                  onPress={() => onPlay(level)}
                  style={{
                    alignSelf: "center",
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: t.deep,
                    paddingHorizontal: 9,
                    justifyContent: "center",
                    borderColor: t.paper,
                    borderWidth: 1,
                  }}
                >
                  <MapInvitation />
                </Pressable>
              </View>
            )}
          </React.Fragment>
        );
      })}
      {first + 10 <= lastLevel && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            alignItems: "center",
            height: 52,
            justifyContent: "center",
            backgroundColor: t.forest,
          }}
        >
          <View style={[s.row, { flexWrap: "nowrap", paddingHorizontal: 10 }]}>
            <Flower seed={(section + 1) % 8} size={28} />
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                s.heading,
                { flexShrink: 1, fontSize: 18, color: t.paper },
              ]}
            >
              {region(section + 1)}
            </Text>
            <Text style={[s.text, { fontSize: 13, color: t.gold }]}>
              {first + 10}–{Math.min(lastLevel, first + 19)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
});
