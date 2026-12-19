import React from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { Flower } from "../../../components/art";
import { ui } from "../../../components/layout";
import { Bloom, flight } from "../../gameplay/components/Bloom";
import { Grass } from "../../gameplay/components/Meadow";

const distance = 100;
const mergedSeed = 1;

function Arrow({ reverse = false }: { reverse?: boolean }) {
  return (
    <Svg
      width={40}
      height={16}
      viewBox="0 0 40 16"
      style={reverse ? styles.reverse : undefined}
    >
      <Path
        d="M3 8H35"
        stroke="#689672"
        strokeWidth={2}
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <Path
        d="M30 3L36 8L30 13"
        fill="none"
        stroke="#689672"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MergeDemo({ reduced }: { reduced: boolean }) {
  const [phase, setPhase] = React.useState<"ready" | "moving" | "merged">(
    "ready",
  );
  const progress = React.useRef(new Animated.Value(0)).current;
  const merged = phase === "merged";

  React.useEffect(() => {
    if (phase !== "moving") return;
    if (reduced) {
      setPhase("merged");
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start(({ finished }) => {
      if (finished) setPhase("merged");
    });
    return () => animation.stop();
  }, [phase, progress, reduced]);

  return (
    <View style={styles.demo}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={merged ? "Try again" : "Merge flowers"}
          disabled={phase === "moving"}
          onPress={() => {
            progress.setValue(0);
            setPhase(merged ? "ready" : reduced ? "merged" : "moving");
          }}
          style={styles.target}
        >
          <View style={styles.center}>
            {phase === "ready" && <Arrow />}
            <View style={{ width: 68, alignItems: "center" }}>
              {!merged ? (
                <Grass size={100} legal focused={phase === "moving"} />
              ) : reduced ? (
                <Flower seed={mergedSeed} size={76} layer />
              ) : (
                <Bloom seed={mergedSeed} size={76} />
              )}
            </View>
            {phase === "ready" && <Arrow reverse />}
          </View>
          <Text style={ui.small}>
            {merged ? "Try again" : "Tap the green sprout"}
          </Text>
        </Pressable>
        {!merged &&
          [0, 3].map((seed, index) => {
            const side = index === 0 ? -1 : 1;
            return (
              <Animated.View
                key={seed}
                pointerEvents="none"
                style={[
                  {
                    position: "absolute",
                    left: "50%",
                    top: 18,
                    marginLeft: side * distance - 30,
                  },
                  phase === "moving" &&
                    flight(progress, seed, -side, 0, distance),
                ]}
              >
                <Flower seed={seed} size={60} />
              </Animated.View>
            );
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: {
    width: "100%",
    maxWidth: 314,
    alignSelf: "center",
    alignItems: "center",
  },
  row: {
    width: "100%",

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  target: {
    alignItems: "center",
  },
  center: {
    flexDirection: "row",
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  reverse: { transform: [{ scaleX: -1 }] },
});
