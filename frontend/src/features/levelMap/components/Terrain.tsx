import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  Ellipse,
} from "react-native-svg";
import { Pip, Flower, Icon } from "../../../components/art";
import { s } from "../../../components/controls";
import { t, meadowTints } from "../../../components/theme";
import type { Save } from "../../../progress/game";
import { Road } from "./Road";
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
  focus: ["#ffb49e", "#ff5570", "#d72255", "#922046"],
  played: ["#cffa8d", "#57c66b", "#239663", "#116451"],
  pending: ["#9ceae5", "#38beb9", "#128888", "#10565d"],
  milestone: ["#fff9aa", "#ffc540", "#e68a16", "#995115"],
  started: ["#f1d7ff", "#b593f3", "#8959c0", "#633e94"],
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
      <Pip />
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
  const id = "stone" + level;
  const [shine, bright, base, dark] = colors[state];
  const focus = state === "focus";
  const text = String(level);
  return (
    <>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id + "edge"} x1="0%" y1="0%" x2="100%" y2="0%">
            {[dark, base, bright, base, dark].map((color, i) => (
              <Stop key={i} offset={i / 4} stopColor={color} />
            ))}
          </LinearGradient>
          <LinearGradient id={id} x1="25%" y1="0%" x2="60%" y2="100%">
            <Stop offset={0} stopColor={shine} />
            <Stop offset={0.43} stopColor={bright} />
            <Stop offset={1} stopColor={base} />
          </LinearGradient>
        </Defs>
        <Ellipse
          cx={54}
          cy={66}
          rx={43}
          ry={27}
          fill="#324110"
          opacity={0.23}
        />
        <Ellipse
          cx={52}
          cy={61}
          rx={41}
          ry={27}
          fill="#383515"
          opacity={0.32}
        />
        {focus && (
          <Ellipse
            cx={50}
            cy={48}
            rx={48}
            ry={38}
            stroke="#fff498"
            strokeWidth={4}
            fill="#ffde55"
          />
        )}
        <Path
          d="M10 41V56A40 29 0 0 0 90 56V41Z"
          fill={"url(#" + id + "edge)"}
          stroke={dark}
          strokeWidth={2}
        />
        <Ellipse cx={50} cy={44} rx={40} ry={29} fill={dark} />
        <Ellipse
          cx={50}
          cy={40}
          rx={40}
          ry={29}
          fill={"url(#" + id + ")"}
          stroke={focus ? "#ffffed" : "#fff6cd"}
          strokeWidth={3}
        />
        <Ellipse
          cx={50}
          cy={40}
          rx={34}
          ry={23.5}
          fill="none"
          stroke={dark}
          strokeOpacity={0.38}
          strokeWidth={1.35}
        />
        <Path
          d="M19 30Q29 13 58 16Q35 18 25 31Q18 36 19 30Z"
          fill="#fff"
          opacity={0.8}
        />
        <Path
          d="M75 57Q80 54 83 47"
          stroke="#fff"
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.5}
        />
      </Svg>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            justifyContent: "center",
            alignItems: "center",
            bottom: size * 0.165,
          },
        ]}
      >
        <Text
          numberOfLines={1}
          style={{
            fontFamily: t.title,
            color: state === "milestone" ? "#713d0c" : "#fffefa",
            fontSize: size * Math.min(0.37, 1.05 / text.length),
            textShadowColor: dark,
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 2,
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
      ) : state === "milestone" ? (
        <View style={{ position: "absolute", top: -5 }}>
          <Icon icon="cup" color={t.deep} size={22} />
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
  reduced,
  onPlay,
}: SectionProps) {
  const d = road(section, width, step, height);
  const first = sectionStart(section);
  const tint = meadowTints[section % meadowTints.length];
  const stroke = width * 0.078;
  return (
    <View
      style={{ width, height, overflow: "hidden", backgroundColor: "#a0cd53" }}
    >
      <Image
        source={require("../../../../assets/images/meadow.png")}
        resizeMode="stretch"
        style={{ width, height, transform: [{ scaleX: section % 2 ? -1 : 1 }] }}
      />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: tint, opacity: section === 0 ? 0 : 0.17 },
        ]}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Road {...{ width, height, stroke, d }} />
      </View>
      {positions.map((_, i) => {
        const level = first + i;
        if (level > lastLevel) return null;
        const key = levelKey(level),
          flower = save.records[key]?.flowers[0];
        const current = level === focus;
        const x = width * xFor(section, i);
        const size = Math.round(step * (current ? 1.08 : i === 9 ? 1 : 0.9));
        const state: State = current
          ? "focus"
          : flower
            ? "played"
            : save.runs[key]
              ? "started"
              : i === 9
                ? "milestone"
                : "pending";
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={"Level " + level}
            accessibilityHint={
              flower
                ? "Completed. Best " + save.records[key].best + " moves"
                : current
                  ? "Current level"
                  : "Play level"
            }
            onPress={() => onPlay(level)}
            style={({ pressed }) => ({
              position: "absolute",
              width: size,
              height: size,
              bottom: step * (i + 0.88) - size * 0.5,
              left: x - size / 2,
              transform: [
                { translateY: pressed ? 5 : 0 },
                { scale: pressed ? 0.94 : 1 },
              ],
              alignItems: "center",
            })}
          >
            <View
              pointerEvents="none"
              style={{ width: size, height: size, alignItems: "center" }}
            >
              <Stone {...{ level, state, size }} badge={flower?.seed} />
              {current && <Marker reduced={reduced} left={x > width * 0.47} />}
            </View>
          </Pressable>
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
            backgroundColor: "#184537",
            borderTopWidth: 3,
            borderTopColor: "#f4c76c",
            borderBottomWidth: 3,
            borderBottomColor: "#a96b2d",
          }}
        >
          <View style={s.row}>
            <Flower seed={(section + 1) % 8} size={28} />
            <Text style={[s.heading, { fontSize: 19, color: t.paper }]}>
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
