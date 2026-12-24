import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import Svg, { Path, G } from "react-native-svg";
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
  const shimmer = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (reduced) return;
    const sweep = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(shimmer, {
            toValue,
            duration: 1750,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: Platform.OS !== "web",
            isInteraction: false,
          }),
        ),
      ),
    );
    sweep.start();
    return () => sweep.stop();
  }, [reduced, shimmer]);
  const size = Math.min(height, width * 0.59);
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          opacity: reduced
            ? 1
            : shimmer.interpolate({
                inputRange: [0, 1],
                outputRange: [0.62, 1],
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
          {glints.map(([x, y, r], i) => (
            <G key={x} transform={`translate(${x} ${y}) scale(${r / 10})`}>
              <Path
                d="M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13"
                fill={i % 3 ? "#f5a821" : "#fff"}
              />
            </G>
          ))}
          <Path
            d="M12 142Q46 112 69 109Q44 119 12 142M286 69Q322 57 345 28Q325 60 286 69"
            fill="#ffffff"
            opacity={0.7}
          />
        </Svg>
      </Animated.View>
      {reduced ? (
        <Flower seed={seed} size={size} layer />
      ) : (
        <Bloom seed={seed} size={size} power={power} />
      )}
    </View>
  );
}

export function Laurel({ right = false }: { right?: boolean }) {
  return (
    <Svg width={38} height={42} viewBox="0 0 38 42">
      <G
        transform={right ? "translate(38 0) scale(-1 1)" : undefined}
        fill="#ca7b16"
      >
        <Path d="M35 40Q8 33 9 10Q11 30 35 38Z" />
        <Path d="M10 15Q1 10 7 1Q13 8 10 15M12 24Q1 22 1 12Q10 15 12 24M19 32Q8 33 4 25Q13 24 19 32M30 38Q21 43 14 36Q23 33 30 38M12 22Q9 13 19 9Q20 17 12 22M19 30Q14 21 23 17Q25 25 19 30M28 36Q21 31 28 23Q33 31 28 36" />
      </G>
    </Svg>
  );
}
