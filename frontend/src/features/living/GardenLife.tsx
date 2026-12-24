import React from "react";
import { Animated, Platform, View } from "react-native";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { Companion } from "../../components/Companion";
import { palettes, Flower } from "../../components/art";
import { guardianPairs, pairIndex } from "./landscape";

export function Relic({
  level,
  size,
  seed,
}: {
  level: number;
  size: number;
  seed: number;
}) {
  const i = pairIndex(level);
  const shape = guardianPairs[i][1].split(" ")[1];
  const [light, base, edge] = palettes[seed % 8];
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <G
          stroke="#593a38"
          fill="#d9944e"
          strokeWidth={2.4}
          strokeLinejoin="round"
        >
          <Path d="M6 56L10 48H50L54 56Z" />
          {shape === "fountain" ? (
            <>
              <Path d="M23 49L28 31H32L37 49M9 24H51Q30 56 9 24" fill={light} />
              <Path
                d="M12 31Q12 3 30 22Q48 3 48 31M30 22V6"
                stroke="#acfff9"
                strokeWidth={4}
                fill="none"
              />
            </>
          ) : shape === "dial" ? (
            <>
              <Path d="M24 48L29 17H31L36 48Z" />
              <Circle cx={30} cy={19} r={17} fill={light} />
              <Path d="M30 4V34M15 19H45M19 8L41 30M41 8L19 30" stroke={edge} />
            </>
          ) : (
            <>
              <Path d="M10 48V18H16V48ZM44 48V18H50V48Z" />
              {shape === "bell" ? (
                <Path
                  d="M14 39Q20 35 20 21Q30 5 40 21Q40 35 46 39ZM28 40V44H32V40"
                  fill="#ffd652"
                />
              ) : shape === "gate" ? (
                <Path d="M14 48V18H46V48ZM30 48V18" fill={light} />
              ) : null}
              <Path
                fill={base}
                d={
                  shape === "arch"
                    ? "M5 23Q30 -15 55 23H46Q30 1 14 23Z"
                    : shape === "shrine"
                      ? "M2 20L30 2L58 20H37L30 37L23 20Z"
                      : "M4 8Q30 15 56 8L52 18H8Z"
                }
              />
            </>
          )}
        </G>
      </Svg>
      <View
        style={{ position: "absolute", left: size * 0.31, top: size * 0.1 }}
      >
        <Flower seed={seed} layer size={size * 0.38} />
      </View>
    </View>
  );
}
export function Resident({ size, level }: { size: number; level: number }) {
  const kind = guardianPairs[pairIndex(level)][0];
  if (kind !== "crown") return <Companion id={kind} size={size} happy />;
  return (
    <View>
      <Companion id="butterfly" size={size} happy />
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute" }}
        viewBox="0 0 60 60"
      >
        <Path
          d="M16 3L24 11L30 1L36 11L44 3L41 19H19Z"
          fill="#ffdb58"
          stroke="#94502c"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
}

export function Evolution({ tier, size }: { tier: number; size: number }) {
  if (!tier) return null;
  const w = size * 1.4;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (size - w) / 2,
        top: (size - w) / 2,
      }}
    >
      <Svg width={w} height={w} viewBox="0 0 100 100">
        {tier === 2 &&
          Array.from({ length: 8 }, (_, i) => (
            <Ellipse
              key={i}
              cx={50}
              cy={25}
              rx={13}
              ry={18}
              fill="#ffa1cc"
              stroke="#b54278"
              strokeWidth={2}
              transform={`rotate(${i * 45} 50 50)`}
            />
          ))}
        {tier === 4 && (
          <Ellipse
            cx={50}
            cy={17}
            rx={23}
            ry={7}
            fill="none"
            stroke="#ffd339"
            strokeWidth={5}
          />
        )}
        {tier !== 2 &&
          [false, true].map((side) => (
            <G
              key={String(side)}
              transform={side ? "translate(100 0) scale(-1 1)" : undefined}
              strokeWidth={2}
              strokeLinejoin="round"
            >
              {tier === 1 ? (
                <Path
                  d="M44 74Q8 84 5 52Q28 52 44 74Z"
                  fill="#62d766"
                  stroke="#246242"
                />
              ) : tier === 3 ? (
                <Path
                  d="M40 56Q5 6 4 38Q3 52 20 56Q-1 67 20 78L42 66Z"
                  fill="#7de9de"
                  stroke="#19646f"
                />
              ) : (
                <Path
                  d="M39 72Q8 80 12 66L4 54L12 52L3 28L40 49Z"
                  fill="#fcf7bd"
                  stroke="#cf843c"
                />
              )}
              {tier >= 3 && (
                <Path
                  d="M11 42L29 53M15 68L29 60"
                  stroke="#fff"
                  strokeWidth={4}
                />
              )}
            </G>
          ))}
      </Svg>
    </View>
  );
}

export function Wander({
  children,
  scale,
  hidden,
  reduced,
}: {
  children: React.ReactNode;
  scale: number;
  hidden?: number;
  reduced: boolean;
}) {
  const [clock] = React.useState(() => new Animated.Value(0));
  const [reveal] = React.useState(() => new Animated.Value(0));
  React.useEffect(() => {
    clock.setValue(0);
    reveal.setValue(reduced ? 1 : 0);
    if (reduced) return;
    const settings = {
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    };
    const walk = Animated.loop(
      Animated.timing(clock, { ...settings, toValue: 1, duration: 9200 }),
    );
    const find = Animated.timing(reveal, {
      ...settings,
      toValue: 1,
      duration: 570,
      delay: 840,
    });
    walk.start();
    if (hidden !== undefined) find.start();
    return () => {
      walk.stop();
      find.stop();
    };
  }, [clock, reveal, reduced, hidden]);
  const interpolate = (outputRange: number[]) =>
    clock.interpolate({
      inputRange: [
        0, 0.1, 0.17, 0.22, 0.27, 0.34, 0.44, 0.53, 0.63, 0.72, 0.84, 0.91, 1,
      ],
      outputRange,
    });
  const x = interpolate(
    [0, 14, 42, 44, 44, 44, 22, 0, -25, -43, -43, -22, 0].map((x) => x * scale),
  );
  const y = interpolate(
    [0, -10, 0, 10, 1, 10, 0, -11, -3, 0, 10, -7, 0].map((y) => y * scale),
  );
  const spin = interpolate([0, 5, 0, 15, -6, 13, 0, 0, -6, 0, -14, 0, 0]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateX: x },
          { translateY: y },
          {
            rotate: spin.interpolate({
              inputRange: [-15, 15],
              outputRange: ["-15deg", "15deg"],
            }),
          },
        ],
      }}
    >
      {children}
      {hidden !== undefined && (
        <Animated.View
          style={{
            position: "absolute",
            top: -34 * scale,
            right: -14 * scale,
            opacity: reveal,
            transform: [
              {
                scale: reveal.interpolate({
                  inputRange: [0, 0.7, 1],
                  outputRange: [0.1, 1.3, 1],
                }),
              },
            ],
          }}
        >
          <Flower size={37 * scale} seed={hidden} layer />
        </Animated.View>
      )}
    </Animated.View>
  );
}
