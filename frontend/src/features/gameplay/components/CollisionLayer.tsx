import React from "react";
import { Animated, Easing, Platform, Text, View } from "react-native";
import { x, y } from "../../../engine/puzzle";
import { Flower } from "../../../components/art";
import { Bloom, flight, powerCallout } from "./Bloom";

export type Shot = {
  cell: number;
  index: number;
  seed: number;
  sources: { c: number; seed: number; layer: boolean }[];
};

function calloutTheme(power: number) {
  if (power >= 10) {
    return { bg: "#fff0b8", border: "#f57eb0", ink: "#5a1834" };
  }
  if (power >= 8) {
    return { bg: "#ffe4f0", border: "#f05a98", ink: "#6a1a42" };
  }
  if (power >= 6) {
    return { bg: "#ffefc2", border: "#f09a1a", ink: "#5c2814" };
  }
  return { bg: "#fff8e1", border: "#f5b82e", ink: "#673626" };
}

// Keep at most two overlays mounted. Replacing the oldest restarts its
// existing native clock and particles without touching any input target.
export const CollisionLayer = React.memo(function CollisionLayer({
  shot,
  unit,
  reduced = false,
}: {
  shot: Shot;
  unit: number;
  reduced?: boolean;
}) {
  const [clock] = React.useState(() => new Animated.Value(0));
  const [calloutClock] = React.useState(() => new Animated.Value(0));
  const power = shot.sources.length;
  const calloutText = powerCallout(power);

  React.useLayoutEffect(() => {
    if (reduced) {
      clock.setValue(1);
      calloutClock.setValue(1);
      return;
    }
    clock.setValue(0);
    const flightAnim = Animated.timing(clock, {
      toValue: 1,
      duration: 175,
      isInteraction: false,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    });
    flightAnim.start();

    let calloutAnim: Animated.CompositeAnimation | undefined;
    if (calloutText) {
      calloutClock.setValue(0);
      calloutAnim = Animated.timing(calloutClock, {
        toValue: 1,
        delay: 96,
        duration: 740,
        isInteraction: false,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      });
      calloutAnim.start();
    }
    return () => {
      flightAnim.stop();
      calloutAnim?.stop();
    };
  }, [clock, calloutClock, shot, reduced, calloutText]);

  if (reduced) return null;

  const { cell, sources } = shot;
  const boardSize = unit * 5;
  const opacity = clock.interpolate({
    inputRange: [0, 0.72, 1],
    outputRange: [1, 0.88, 0],
  });
  const gatherScale = clock.interpolate({
    inputRange: [0, 0.25, 0.7, 1],
    outputRange: [1.22, 1.05, 0.28, 0.2],
  });
  const gatherOpacity = clock.interpolate({
    inputRange: [0, 0.25, 0.65, 1],
    outputRange: [0, 0.52, 0.68, 0],
  });

  // Clamp callout anchor horizontally within the 5x5 board so edge merges stay legible.
  const calloutWidth = Math.min(boardSize * 0.72, Math.max(124, unit * 2.4));
  const targetCenterX = (x(cell) + 0.5) * unit;
  const calloutLeft = Math.max(
    4,
    Math.min(boardSize - calloutWidth - 4, targetCenterX - calloutWidth / 2),
  );
  const onTopRow = y(cell) === 0;
  const calloutTop = y(cell) * unit + (onTopRow ? unit * 0.12 : -unit * 0.14);
  const theme = calloutTheme(power);

  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: "absolute",
        zIndex: 5,
        top: 0,
        left: 0,
        width: boardSize,
        height: boardSize,
      }}
    >
      {sources.map(({ c, seed, layer }, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: x(c) * unit,
            top: y(c) * unit,
            width: unit,
            height: unit,
            justifyContent: "center",
            alignItems: "center",
            opacity,
            ...flight(clock, seed, x(cell) - x(c), y(cell) - y(c), unit),
          }}
        >
          <Flower seed={seed} size={unit * 0.79} layer={layer} />
        </Animated.View>
      ))}

      {/* Anticipatory pull-in ring + impact burst at merge destination */}
      <View
        style={{
          position: "absolute",
          left: x(cell) * unit,
          top: y(cell) * unit,
          width: unit,
          height: unit,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            width: unit * 0.82,
            height: unit * 0.82,
            borderRadius: unit,
            borderWidth: power >= 6 ? 2.5 : 1.5,
            borderColor: power >= 8 ? "#fb7cb0" : "#ffd84d",
            opacity: gatherOpacity,
            transform: [{ scale: gatherScale }],
          }}
        />
        <Bloom
          size={unit * 0.79}
          seed={shot.seed}
          power={power}
          burst={shot.index}
          reduced={reduced}
        />
      </View>

      {/* Floating power callout on 4×+ merges */}
      {calloutText && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: calloutLeft,
            top: calloutTop,
            width: calloutWidth,
            alignItems: "center",
            opacity: calloutClock.interpolate({
              inputRange: [0, 0.14, 0.72, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [
              {
                translateY: calloutClock.interpolate({
                  inputRange: [0, 0.45, 1],
                  outputRange: [
                    onTopRow ? 4 : 8,
                    onTopRow ? -unit * 0.24 : -unit * 0.56,
                    onTopRow ? -unit * 0.42 : -unit * 0.84,
                  ],
                }),
              },
              {
                scale: calloutClock.interpolate({
                  inputRange: [0, 0.18, 0.36, 1],
                  outputRange: [0.55, 1.15, 1, 0.96],
                }),
              },
            ],
          }}
        >
          <View
            style={{
              backgroundColor: theme.bg,
              borderColor: theme.border,
              borderWidth: 1.5,
              borderRadius: 999,
              paddingHorizontal: 11,
              paddingVertical: 3,
              shadowColor: "#5c2814",
              shadowOpacity: 0.18,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: 3,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "BloomDisplay",
                fontSize: Math.max(13, Math.min(18, Math.round(unit * 0.24))),
                color: theme.ink,
                letterSpacing: 0.2,
              }}
            >
              {calloutText}
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
});
