import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import { fusionIndex } from "../../../engine/fusion";
import { Flower, flowerKind, Butterfly } from "../../../components/art";

const speciesMotion = [
  // lateral offsets along the flight, spin in degrees, bloom overshoot, petal count
  { bend: [0.28, 0.36, 0.18], spin: 120, peak: 1.22, petals: 8 },
  { bend: [-0.15, -0.44, -0.27], spin: -72, peak: 1.14, petals: 9 },
  { bend: [0.26, -0.07, -0.16], spin: 170, peak: 1.32, petals: 7 },
  { bend: [-0.23, 0.2, 0.11], spin: -215, peak: 1.19, petals: 6 },
  { bend: [0.18, 0.54, 0.35], spin: 260, peak: 1.21, petals: 12 },
  { bend: [-0.33, -0.23, 0.09], spin: -100, peak: 1.27, petals: 5 },
  { bend: [0.09, -0.29, -0.38], spin: 145, peak: 1.16, petals: 6 },
  { bend: [-0.04, 0.05, 0.01], spin: 320, peak: 1.34, petals: 15 },
];

export function flight(
  progress: Animated.Value,
  seed: number,
  dx: number,
  dy: number,
  unit: number,
) {
  const { bend, spin } = speciesMotion[flowerKind(seed)];
  const length = Math.hypot(dx, dy);
  // Tilt into the turn, then face the board again before impact.
  const bank = Math.sign(spin) * (24 + (seed % 19));
  const inputRange = [0, 0.22, 0.53, 0.8, 1];
  const lateral = [0, ...bend, 0];
  const along = [0, -0.04, 0.29, 0.76, 1];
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
          inputRange: [0, 0.45, 1],
          outputRange: ["0deg", bank + "deg", "0deg"],
        }),
      },
      {
        rotateY: progress.interpolate({
          inputRange: [0, 0.7, 1],
          outputRange: ["0deg", -bank * 0.65 + "deg", "0deg"],
        }),
      },
      {
        rotate: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", spin + "deg"],
        }),
      },
      {
        scale: progress.interpolate({
          inputRange,
          outputRange: [1, 0.93, 1.13, 0.86, 0.23],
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
export function Bloom({
  seed,
  size,
  power = 2,
  burst,
}: {
  seed: number;
  size: number;
  power?: number;
  burst?: number;
}) {
  const tier = fusionIndex(power);
  const [progress] = React.useState(() => new Animated.Value(0));
  const { spin, peak, petals } = speciesMotion[flowerKind(seed)];
  React.useLayoutEffect(() => {
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      delay: burst === undefined ? 0 : 84,
      duration: 360 + tier * 45,
      isInteraction: false,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== "web",
    });
    anim.start();
    return () => anim.stop();
  }, [progress, tier, burst]);
  const scale = progress.interpolate({
    inputRange: [0, 0.46, 0.72, 1],
    outputRange: [0.23, peak, 0.93, 1],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-spin * 0.42 + "deg", "0deg"],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.2, 0.65, 1],
    outputRange: [0, 1, 1, 0],
  });
  const count = burst === undefined ? Math.min(10, petals) + tier : 8;
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      {tier > 0 && (
        <Animated.View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size,
            borderWidth: tier >= 3 ? 4 : 2,
            borderColor: tier >= 3 ? "#fb7cb0" : "#ffce43",
            opacity,
            transform: [
              {
                scale: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1.5 + tier * 0.16],
                }),
              },
            ],
          }}
        />
      )}
      {tier >= 2 &&
        [-1, 1].map((dir) => (
          <Animated.View
            key={"butterfly" + dir}
            style={{
              position: "absolute",
              opacity,
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, dir * size * 0.72],
                  }),
                },
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -size * 0.68],
                  }),
                },
                { rotate: dir * 22 + "deg" },
              ],
            }}
          >
            <Butterfly size={size * 0.28} seed={dir + 4} />
          </Animated.View>
        ))}
      {Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count;
        const radius = size * (i % 2 ? 0.84 : 0.7);
        const drift = (v: number, arc: number) =>
          progress.interpolate({
            inputRange: [0, 0.58, 1],
            outputRange: [0, v * 0.78 + arc, v],
          });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              width: size * 0.11,
              height: size * 0.21,
              borderRadius: size,
              borderBottomRightRadius: 1,
              backgroundColor:
                tier >= 3
                  ? colors[i % 8]
                  : i % 3 === 0
                    ? "#ffdc55"
                    : colors[seed % 8],
              opacity,
              transform: [
                {
                  translateX: drift(
                    Math.cos(angle) * radius,
                    Math.sin(angle) * size * 0.13 * Math.sign(spin),
                  ),
                },
                { translateY: drift(Math.sin(angle) * radius, -size * 0.15) },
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
      {burst === undefined && (
        <Animated.View style={{ transform: [{ scale }, { rotate }] }}>
          <Flower seed={seed} size={size} layer />
        </Animated.View>
      )}
    </View>
  );
}
