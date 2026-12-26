import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import { fusionIndex } from "../../../engine/fusion";
import { Flower, flowerKind, Butterfly } from "../../../components/art";

const speciesMotion = [
  // lateral offsets along the flight, spin in degrees, bloom overshoot, petal count
  { bend: [0.28, 0.36, 0.18], spin: 120, peak: 1.24, petals: 8 },
  { bend: [-0.15, -0.44, -0.27], spin: -72, peak: 1.16, petals: 9 },
  { bend: [0.26, -0.07, -0.16], spin: 170, peak: 1.32, petals: 7 },
  { bend: [-0.23, 0.2, 0.11], spin: -215, peak: 1.21, petals: 6 },
  { bend: [0.18, 0.54, 0.35], spin: 260, peak: 1.23, petals: 12 },
  { bend: [-0.33, -0.23, 0.09], spin: -100, peak: 1.28, petals: 5 },
  { bend: [0.09, -0.29, -0.38], spin: 145, peak: 1.18, petals: 6 },
  { bend: [-0.04, 0.05, 0.01], spin: 320, peak: 1.34, petals: 15 },
];

export function powerCallout(power: number): string | null {
  if (power >= 10) return `${power}× Legendary!`;
  if (power >= 8) return `${power}× Miracle!`;
  if (power >= 6) return `${power}× Radiant!`;
  if (power >= 4) return `${power}× Bloom!`;
  return null;
}

export function flight(
  progress: Animated.Value,
  seed: number,
  dx: number,
  dy: number,
  unit: number,
) {
  const { bend, spin } = speciesMotion[flowerKind(seed)];
  const length = Math.max(1, Math.hypot(dx, dy));
  // Anticipatory pull-back, expressive bank into the curve, then whip-snap into impact.
  const bank = Math.sign(spin) * (26 + (seed % 19));
  const inputRange = [0, 0.2, 0.5, 0.8, 1];
  const lateral = [0, ...bend, 0];
  const along = [0, -0.14, 0.26, 0.78, 1];
  const axis = (distance: number, normal: number) =>
    progress.interpolate({
      inputRange,
      outputRange: along.map(
        (v, i) => unit * (distance * v + (normal * lateral[i]) / length),
      ),
    });
  return {
    transform: [
      { translateX: axis(dx, -dy) },
      { translateY: axis(dy, dx) },
      { perspective: unit * 6 },
      {
        rotateX: progress.interpolate({
          inputRange: [0, 0.42, 1],
          outputRange: ["0deg", bank + "deg", "0deg"],
        }),
      },
      {
        rotateY: progress.interpolate({
          inputRange: [0, 0.68, 1],
          outputRange: ["0deg", -bank * 0.65 + "deg", "0deg"],
        }),
      },
      {
        rotate: progress.interpolate({
          inputRange: [0, 0.2, 1],
          outputRange: ["0deg", -spin * 0.08 + "deg", spin + "deg"],
        }),
      },
      {
        scale: progress.interpolate({
          inputRange,
          outputRange: [1, 0.88, 1.18, 0.9, 0.22],
        }),
      },
    ],
  };
}

const colors = [
  "#fa746b",
  "#aa78ee",
  "#ffbf26",
  "#66baff",
  "#ff80b3",
  "#40bca0",
  "#ff8c46",
  "#8884f6",
];

const goldPalette = ["#ffd84d", "#ffbe2e", "#fff0a6", "#f5a623"];

type RingSpec = {
  color: string;
  width: number;
  maxScale: number;
  start: number;
  peakOpacity: number;
};

function shockwaveRings(tier: number): RingSpec[] {
  if (tier >= 3) {
    return [
      { color: "#fb7cb0", width: 4, maxScale: 2.08, start: 0, peakOpacity: 0.95 },
      { color: "#ffce43", width: 2.5, maxScale: 2.4, start: 0.08, peakOpacity: 0.85 },
      { color: "#fff7d6", width: 1.5, maxScale: 2.68, start: 0.16, peakOpacity: 0.72 },
    ];
  }
  if (tier === 2) {
    return [
      { color: "#ffbe2e", width: 3, maxScale: 1.88, start: 0, peakOpacity: 0.92 },
      { color: "#ff99c2", width: 2, maxScale: 2.18, start: 0.1, peakOpacity: 0.78 },
    ];
  }
  if (tier === 1) {
    return [
      { color: "#ffce43", width: 2.5, maxScale: 1.65, start: 0, peakOpacity: 0.88 },
      { color: "#fff0a6", width: 1.5, maxScale: 1.92, start: 0.1, peakOpacity: 0.68 },
    ];
  }
  return [
    { color: "#ffe082", width: 2, maxScale: 1.38, start: 0, peakOpacity: 0.75 },
  ];
}

export function Bloom({
  seed,
  size,
  power = 2,
  burst,
  reduced = false,
}: {
  seed: number;
  size: number;
  power?: number;
  burst?: number;
  reduced?: boolean;
}) {
  const tier = fusionIndex(power);
  const [progress] = React.useState(() => new Animated.Value(0));
  const { spin, peak, petals } = speciesMotion[flowerKind(seed)];

  React.useLayoutEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      delay: burst === undefined ? 0 : 108,
      duration: 420 + tier * 55,
      isInteraction: false,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    });
    anim.start();
    return () => anim.stop();
  }, [progress, tier, burst, reduced]);

  if (reduced) {
    if (burst !== undefined) return null;
    return (
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        <Flower seed={seed} size={size} layer />
      </View>
    );
  }

  const scale = progress.interpolate({
    inputRange: [0, 0.34, 0.6, 0.82, 1],
    outputRange: [0.22, peak + tier * 0.03, 0.92, 1.04, 1],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-spin * 0.42 + "deg", "0deg"],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.14, 0.66, 1],
    outputRange: [0, 1, 0.96, 0],
  });
  const flashOpacity = progress.interpolate({
    inputRange: [0, 0.14, 0.44, 1],
    outputRange: [0, 0.84 + tier * 0.03, 0, 0],
  });
  const flashScale = progress.interpolate({
    inputRange: [0, 0.18, 0.5, 1],
    outputRange: [0.22, 1.12 + tier * 0.1, 1.42 + tier * 0.12, 1.45],
  });

  const rings = shockwaveRings(tier);
  const count =
    burst === undefined
      ? Math.min(12, petals) + tier * 2
      : Math.min(14, 7 + tier * 2);
  const sparkleCount = tier >= 3 ? 10 : tier >= 1 ? 6 : burst === undefined ? 4 : 0;
  const butterflies = tier >= 4 ? [-1, 0, 1] : tier >= 2 ? [-1, 1] : [];

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      {/* Warm impact core flash */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: size * 0.92,
          height: size * 0.92,
          borderRadius: size,
          backgroundColor: tier >= 3 ? "#ffe6f2" : "#fff6cc",
          opacity: flashOpacity,
          transform: [{ scale: flashScale }],
        }}
      />

      {/* Power-scaled impact shockwave rings */}
      {rings.map((ring, idx) => {
        const mid = Math.min(0.95, ring.start + 0.18);
        const fade = Math.min(0.98, ring.start + 0.62);
        const ringOpacity =
          ring.start === 0
            ? progress.interpolate({
                inputRange: [0, mid, fade, 1],
                outputRange: [0, ring.peakOpacity, ring.peakOpacity * 0.4, 0],
              })
            : progress.interpolate({
                inputRange: [0, ring.start, mid, fade, 1],
                outputRange: [0, 0, ring.peakOpacity, ring.peakOpacity * 0.35, 0],
              });
        const ringScale =
          ring.start === 0
            ? progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.24, ring.maxScale],
              })
            : progress.interpolate({
                inputRange: [0, ring.start, 1],
                outputRange: [0.24, 0.24, ring.maxScale],
              });
        return (
          <Animated.View
            key={"ring-" + idx}
            pointerEvents="none"
            style={{
              position: "absolute",
              width: size,
              height: size,
              borderRadius: size,
              borderWidth: ring.width,
              borderColor: ring.color,
              opacity: ringOpacity,
              transform: [{ scale: ringScale }],
            }}
          />
        );
      })}

      {/* Butterflies on radiant/miracle/legendary merges */}
      {butterflies.map((dir) => (
        <Animated.View
          key={"butterfly-" + dir}
          pointerEvents="none"
          style={{
            position: "absolute",
            opacity,
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 0.55, 1],
                  outputRange: [0, dir * size * 0.54, dir * size * 0.84],
                }),
              },
              {
                translateY: progress.interpolate({
                  inputRange: [0, 0.55, 1],
                  outputRange: [
                    0,
                    -size * (dir === 0 ? 0.62 : 0.44),
                    -size * (dir === 0 ? 0.95 : 0.76),
                  ],
                }),
              },
              {
                scale: progress.interpolate({
                  inputRange: [0, 0.35, 1],
                  outputRange: [0.38, 1.08, 0.88],
                }),
              },
              { rotate: dir * 22 + "deg" },
            ],
          }}
        >
          <Butterfly size={size * 0.28} seed={dir + 4} />
        </Animated.View>
      ))}

      {/* Species & golden petal burst */}
      {Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count + ((seed % 7) * 0.14);
        const radius = size * (i % 2 ? 0.88 : 0.72) * (1 + tier * 0.08);
        const isGolden =
          (tier >= 1 && i % 2 === 0) ||
          (tier === 0 && i % 3 === 0);
        const petalColor =
          tier >= 3
            ? i % 3 === 0
              ? goldPalette[i % goldPalette.length]
              : colors[i % colors.length]
            : isGolden
              ? goldPalette[i % goldPalette.length]
              : colors[(seed + i) % colors.length];
        const drift = (v: number, arc: number) =>
          progress.interpolate({
            inputRange: [0, 0.55, 1],
            outputRange: [0, v * 0.8 + arc, v],
          });
        return (
          <Animated.View
            key={"petal-" + i}
            pointerEvents="none"
            style={{
              position: "absolute",
              width: size * (isGolden ? 0.12 : 0.11),
              height: size * (isGolden ? 0.23 : 0.21),
              borderRadius: size,
              borderBottomRightRadius: 1,
              backgroundColor: petalColor,
              opacity,
              transform: [
                {
                  translateX: drift(
                    Math.cos(angle) * radius,
                    Math.sin(angle) * size * 0.14 * Math.sign(spin),
                  ),
                },
                { translateY: drift(Math.sin(angle) * radius, -size * 0.16) },
                {
                  scale: progress.interpolate({
                    inputRange: [0, 0.32, 1],
                    outputRange: [0.35, 1.08, 0.55],
                  }),
                },
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      angle + "rad",
                      angle + (spin * Math.PI) / 180 + "rad",
                    ],
                  }),
                },
              ],
            }}
          />
        );
      })}

      {/* Golden diamond sparkle particles on big merges & bloom reveals */}
      {Array.from({ length: sparkleCount }, (_, i) => {
        const angle =
          (2 * Math.PI * i) / sparkleCount + Math.PI / sparkleCount + (seed % 5) * 0.11;
        const radius = size * (0.96 + (i % 3) * 0.18 + tier * 0.06);
        const moteSize = Math.max(4, size * (i % 2 === 0 ? 0.11 : 0.08));
        return (
          <Animated.View
            key={"sparkle-" + i}
            pointerEvents="none"
            style={{
              position: "absolute",
              width: moteSize,
              height: moteSize,
              borderRadius: moteSize * 0.22,
              backgroundColor: i % 2 === 0 ? "#fff7cc" : "#ffd23f",
              opacity: progress.interpolate({
                inputRange: [0, 0.15, 0.52, 0.84, 1],
                outputRange: [0, 1, 0.72, 0.95, 0],
              }),
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 0.62, 1],
                    outputRange: [
                      0,
                      Math.cos(angle) * radius * 0.78,
                      Math.cos(angle) * radius,
                    ],
                  }),
                },
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 0.62, 1],
                    outputRange: [
                      0,
                      Math.sin(angle) * radius * 0.78 - size * 0.1,
                      Math.sin(angle) * radius - size * 0.18,
                    ],
                  }),
                },
                {
                  scale: progress.interpolate({
                    inputRange: [0, 0.25, 0.55, 0.78, 1],
                    outputRange: [0.1, 1.25, 0.55, 1.05, 0.1],
                  }),
                },
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["45deg", i % 2 === 0 ? "135deg" : "-45deg"],
                  }),
                },
              ],
            }}
          />
        );
      })}

      {/* Elastic centerpiece bloom reveal */}
      {burst === undefined && (
        <Animated.View style={{ transform: [{ scale }, { rotate }] }}>
          <Flower seed={seed} size={size} layer />
        </Animated.View>
      )}
    </View>
  );
}
