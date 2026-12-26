import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { fusionIndex } from "../../../engine/fusion";
import { Flower } from "../../../components/art";
import { Bloom } from "./Bloom";

const glints = [
  [16, 97, 5],
  [43, 62, 11],
  [72, 37, 4],
  [86, 63, 6],
  [52, 146, 6],
  [92, 164, 11],
  [310, 49, 6],
  [265, 31, 10],
  [290, 89, 5],
  [332, 113, 11],
  [301, 164, 4],
  [276, 137, 8],
];

const celebrationGold = ["#ffd84d", "#ffbe2e", "#fff2b2", "#f59e21", "#ff9ec4"];

// Deterministic ambient sparkle seeds so rendering stays pure.
const ambientMotes = [
  { x: -0.34, y: 0.16, size: 6, phase: 0 },
  { x: -0.22, y: -0.18, size: 5, phase: 0.22 },
  { x: 0.24, y: 0.22, size: 6, phase: 0.45 },
  { x: 0.35, y: -0.06, size: 5, phase: 0.68 },
  { x: -0.08, y: -0.32, size: 4, phase: 0.84 },
  { x: 0.12, y: 0.3, size: 5, phase: 0.35 },
];

export function Prize({
  power,
  seed,
  width,
  height,
  reduced,
}: {
  power?: number;
  seed: number;
  width: number;
  height: number;
  reduced: boolean;
}) {
  const tier = fusionIndex(power ?? 2);
  const shimmer = React.useRef(new Animated.Value(0)).current;
  const entrance = React.useRef(new Animated.Value(0)).current;
  const haloSpin = React.useRef(new Animated.Value(0)).current;
  const drift = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (reduced) return;
    const native = Platform.OS !== "web";

    entrance.setValue(0);
    const burst = Animated.timing(entrance, {
      toValue: 1,
      duration: 1180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
      isInteraction: false,
    });

    const sweep = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(shimmer, {
            toValue,
            duration: 1850,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: native,
            isInteraction: false,
          }),
        ),
      ),
    );

    haloSpin.setValue(0);
    const spin = Animated.loop(
      Animated.timing(haloSpin, {
        toValue: 1,
        duration: 28000,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    );

    drift.setValue(0);
    const float = Animated.loop(
      Animated.timing(drift, {
        toValue: 1,
        duration: 3200,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    );

    burst.start();
    sweep.start();
    spin.start();
    float.start();
    return () => {
      burst.stop();
      sweep.stop();
      spin.stop();
      float.stop();
    };
  }, [reduced, shimmer, entrance, haloSpin, drift, seed]);

  const size = Math.min(height, width * 0.59);
  const haloSize = Math.min(width * 0.82, height * 1.15);
  const confettiCount = tier >= 2 ? 16 : 12;

  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, alignItems: "center", justifyContent: "center" }}
    >
      {/* Radiant golden sunburst halo */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: haloSize,
          height: haloSize,
          opacity: reduced
            ? 0.72
            : entrance.interpolate({
                inputRange: [0, 0.35, 1],
                outputRange: [0, 0.88, 0.78],
              }),
          transform: reduced
            ? []
            : [
                {
                  scale: entrance.interpolate({
                    inputRange: [0, 0.45, 1],
                    outputRange: [0.42, 1.06, 1],
                  }),
                },
                {
                  rotate: haloSpin.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0deg", "360deg"],
                  }),
                },
              ],
        }}
      >
        <Svg width={haloSize} height={haloSize} viewBox="0 0 200 200">
          <Defs>
            <RadialGradient id="prizeHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#fff4b8" stopOpacity="0.85" />
              <Stop offset="52%" stopColor="#ffd35c" stopOpacity="0.32" />
              <Stop offset="100%" stopColor="#ffd35c" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx="100" cy="100" r="96" fill="url(#prizeHalo)" />
          {Array.from({ length: 12 }, (_, i) => (
            <G key={i} transform={`rotate(${i * 30} 100 100)`}>
              <Path
                d="M100 100 L95 14 L105 14 Z"
                fill={i % 2 === 0 ? "#ffe074" : "#fff7d6"}
                opacity={i % 2 === 0 ? 0.24 : 0.16}
              />
            </G>
          ))}
        </Svg>
      </Animated.View>

      {/* Primary twinkling star glints & light swooshes */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          opacity: reduced
            ? 1
            : shimmer.interpolate({
                inputRange: [0, 1],
                outputRange: [0.58, 1],
              }),
          transform: [
            {
              translateY: reduced
                ? 0
                : shimmer.interpolate({
                    inputRange: [0, 1],
                    outputRange: [4, -4],
                  }),
            },
          ],
        }}
      >
        <Svg
          width={width}
          height={height}
          viewBox="0 0 350 200"
          preserveAspectRatio="none"
        >
          {glints
            .filter((_, i) => i % 2 === 0)
            .map(([gx, gy, r], i) => (
              <G key={gx} transform={`translate(${gx} ${gy}) scale(${r / 10})`}>
                <Path
                  d="M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13"
                  fill={i % 3 ? "#f5a821" : "#fff"}
                />
              </G>
            ))}
          <Path
            d="M12 142Q46 112 69 109Q44 119 12 142M286 69Q322 57 345 28Q325 60 286 69"
            fill="#ffffff"
            opacity={0.74}
          />
        </Svg>
      </Animated.View>

      {/* Counter-phase star glints for organic sparkle depth */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          opacity: reduced
            ? 0.92
            : shimmer.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.48],
              }),
          transform: [
            {
              translateY: reduced
                ? 0
                : shimmer.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-3, 3],
                  }),
            },
          ],
        }}
      >
        <Svg
          width={width}
          height={height}
          viewBox="0 0 350 200"
          preserveAspectRatio="none"
        >
          {glints
            .filter((_, i) => i % 2 === 1)
            .map(([gx, gy, r], i) => (
              <G key={gx} transform={`translate(${gx} ${gy}) scale(${r / 10})`}>
                <Path
                  d="M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13"
                  fill={i % 2 ? "#ffd447" : "#fff"}
                />
              </G>
            ))}
        </Svg>
      </Animated.View>

      {/* Celebratory golden petal & sparkle fountain on win entrance */}
      {!reduced &&
        Array.from({ length: confettiCount }, (_, i) => {
          const spread = (i / (confettiCount - 1)) * 2 - 1; // -1..1
          const reachX = spread * width * (0.34 + ((i * 19 + seed) % 10) * 0.012);
          const apexY = -height * (0.26 + (i % 4) * 0.085);
          const endY = height * (0.14 + (i % 3) * 0.09);
          const isSparkle = i % 3 === 0;
          const color =
            tier >= 3 && i % 4 === 1
              ? "#ff9ec4"
              : celebrationGold[(i + seed) % 4];
          const rotEnd = (spread >= 0 ? 1 : -1) * (160 + (i % 4) * 65);
          return (
            <Animated.View
              key={"confetti-" + i}
              pointerEvents="none"
              style={{
                position: "absolute",
                width: isSparkle ? 7 : 8,
                height: isSparkle ? 7 : 14,
                borderRadius: isSparkle ? 2 : 10,
                borderBottomRightRadius: isSparkle ? 2 : 1,
                backgroundColor: color,
                opacity: entrance.interpolate({
                  inputRange: [0, 0.12, 0.72, 1],
                  outputRange: [0, 1, 0.9, 0],
                }),
                transform: [
                  {
                    translateX: entrance.interpolate({
                      inputRange: [0, 0.42, 1],
                      outputRange: [0, reachX * 0.72, reachX],
                    }),
                  },
                  {
                    translateY: entrance.interpolate({
                      inputRange: [0, 0.36, 1],
                      outputRange: [8, apexY, endY],
                    }),
                  },
                  {
                    scale: entrance.interpolate({
                      inputRange: [0, 0.22, 0.75, 1],
                      outputRange: [0.25, 1.15, 0.92, 0.45],
                    }),
                  },
                  {
                    rotate: entrance.interpolate({
                      inputRange: [0, 1],
                      outputRange: [
                        isSparkle ? "45deg" : "0deg",
                        rotEnd + "deg",
                      ],
                    }),
                  },
                ],
              }}
            />
          );
        })}

      {/* Gentle continuous floating golden sparkles around the prize */}
      {!reduced &&
        ambientMotes.map((mote, i) => {
          const stops = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
          const wave = (t: number) => Math.sin((t + mote.phase) * 2 * Math.PI);
          const sway = (t: number) => Math.cos((t + mote.phase) * 2 * Math.PI);
          return (
            <Animated.View
              key={"mote-" + i}
              pointerEvents="none"
              style={{
                position: "absolute",
                width: mote.size,
                height: mote.size,
                borderRadius: 1.5,
                backgroundColor: i % 2 === 0 ? "#fff6cc" : "#ffd23f",
                opacity: drift.interpolate({
                  inputRange: stops,
                  outputRange: stops.map((t) => 0.12 + 0.78 * (0.5 + 0.5 * wave(t))),
                }),
                transform: [
                  { translateX: mote.x * width },
                  {
                    translateY: drift.interpolate({
                      inputRange: stops,
                      outputRange: stops.map(
                        (t) => mote.y * height + sway(t) * 11,
                      ),
                    }),
                  },
                  {
                    scale: drift.interpolate({
                      inputRange: stops,
                      outputRange: stops.map(
                        (t) => 0.45 + 0.7 * (0.5 + 0.5 * wave(t)),
                      ),
                    }),
                  },
                  { rotate: i % 2 === 0 ? "45deg" : "30deg" },
                ],
              }}
            />
          );
        })}

      {reduced ? (
        <Flower seed={seed} size={size} layer />
      ) : (
        <Bloom seed={seed} size={size} power={power} reduced={reduced} />
      )}
    </View>
  );
}

export function Laurel({ right = false }: { right?: boolean }) {
  return (
    <Svg width={38} height={42} viewBox="0 0 38 42">
      <G transform={right ? "translate(38 0) scale(-1 1)" : undefined}>
        <G fill="#ca7b16">
          <Path d="M35 40Q8 33 9 10Q11 30 35 38Z" />
          <Path d="M10 15Q1 10 7 1Q13 8 10 15M12 24Q1 22 1 12Q10 15 12 24M19 32Q8 33 4 25Q13 24 19 32M30 38Q21 43 14 36Q23 33 30 38M12 22Q9 13 19 9Q20 17 12 22M19 30Q14 21 23 17Q25 25 19 30M28 36Q21 31 28 23Q33 31 28 36" />
        </G>
        <G fill="#ebb038" opacity={0.55}>
          <Path d="M9 12Q4 9 7 4Q10 8 9 12M11 21Q5 20 4 14Q9 16 11 21M17 30Q10 30 7 26Q13 26 17 30M27 36Q21 39 17 36Q22 34 27 36" />
        </G>
      </G>
    </Svg>
  );
}
