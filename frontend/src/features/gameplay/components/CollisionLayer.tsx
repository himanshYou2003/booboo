import React from "react";
import { Animated, Easing, Platform, View } from "react-native";
import { x, y } from "../../../engine/puzzle";
import { Flower } from "../../../components/art";
import { Bloom, flight } from "./Bloom";

export type Shot = {
  cell: number;
  index: number;
  seed: number;
  sources: { c: number; seed: number; layer: boolean }[];
};

// Keep at most two overlays mounted. Replacing the oldest restarts its
// existing native clock and particles without touching any input target.
export const CollisionLayer = React.memo(function CollisionLayer({
  shot,
  unit,
}: {
  shot: Shot;
  unit: number;
}) {
  const [clock] = React.useState(() => new Animated.Value(0));
  React.useLayoutEffect(() => {
    clock.setValue(0);
    const animation = Animated.timing(clock, {
      toValue: 1,
      duration: 146,
      isInteraction: false,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [clock, shot]);
  const { cell, sources } = shot;
  const opacity = clock.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 0.85, 0],
  });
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
        width: unit * 5,
        height: unit * 5,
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
        <Bloom
          size={unit * 0.79}
          seed={shot.seed}
          power={sources.length}
          burst={shot.index}
        />
      </View>
    </View>
  );
});
