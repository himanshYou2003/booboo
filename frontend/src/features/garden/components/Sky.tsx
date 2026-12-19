import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { Butterfly } from "../../../components/art";

export function Sky({
  count,
  width,
  night,
  reduced,
  finale,
}: {
  count: number;
  width: number;
  night: boolean;
  reduced: boolean;
  finale: number[];
}) {
  const t = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || count < 10) return;
    const cycle = Animated.loop(
      Animated.timing(t, {
        toValue: 1,
        duration: 6900,
        useNativeDriver: Platform.OS !== "web",
      }),
    );
    cycle.start();
    return () => cycle.stop();
  }, [count, reduced]);
  useEffect(() => {
    lift.setValue(reduced ? 1 : 0);
    if (!reduced && finale.length)
      Animated.timing(lift, {
        toValue: 1,
        duration: 2300,
        useNativeDriver: Platform.OS !== "web",
      }).start();
  }, [finale.length, reduced]);
  const drift = (a: number, b: number) =>
    t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [a, b, a] });
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {night &&
        count >= 50 &&
        ["#44ffc0", "#b193ff", "#6cd3ff"].map((color, i) => (
          <Animated.View
            key={color}
            style={{
              position: "absolute",
              top: 35 + i * 9,
              width,
              height: 45,
              borderRadius: 60,
              backgroundColor: color,
              opacity: drift(0.13, 0.3),
              transform: [{ rotate: "-11deg" }],
            }}
          />
        ))}
      {night && count >= 20 && !reduced && (
        <Animated.View
          style={{
            position: "absolute",
            top: 5,
            width: 45,
            height: 2,
            backgroundColor: "white",
            transform: [
              {
                translateX: t.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-90, width * 2],
                }),
              },
              {
                translateY: t.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 180],
                }),
              },
              { rotate: "16deg" },
            ],
          }}
        />
      )}
      {count >= 10 &&
        Array.from({ length: count >= 40 ? 26 : 15 }, (_, i) => {
          const petal = i >= 15;
          return (
            <Animated.View
              key={i}
              style={{
                position: "absolute",
                left: (i * 73) % (width - 12),
                top: petal ? 0 : 110 + ((i * 49) % 200),
                width: petal ? 12 : 5,
                height: 6,
                backgroundColor: petal ? "#ffb8b2" : "#fffca0",
                borderRadius: 8,
                opacity: drift(i % 2 ? 0.9 : 0.35, i % 2 ? 0.35 : 0.9),
                transform: [
                  {
                    translateY: petal
                      ? t.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-i * 5, 340 + i * 2],
                        })
                      : drift(-12, 14),
                  },
                  { translateX: drift(0, 12) },
                  { rotate: "-25deg" },
                ],
              }}
            />
          );
        })}
      {finale.map((seed, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: (((i % 5) + 0.5) * width) / 5 - 18,
            transform: [
              {
                translateY: lift.interpolate({
                  inputRange: [0, 1],
                  outputRange: [
                    175 + Math.floor(i / 5) * 87,
                    24 + Math.floor(i / 5) * 64 + Math.sin(i) * 17,
                  ],
                }),
              },
            ],
          }}
        >
          <Butterfly seed={seed} />
        </Animated.View>
      ))}
    </View>
  );
}
