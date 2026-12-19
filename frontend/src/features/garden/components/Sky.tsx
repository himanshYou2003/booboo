import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import Svg, { Circle, Path, G } from "react-native-svg";
import { Butterfly } from "../../../components/art";

export function Sky({
  count,
  tint,
  width,
  night,
  reduced,
  finale,
}: {
  count: number;
  tint: string;
  width: number;
  night: boolean;
  reduced: boolean;
  finale: { slot: number; seed: number }[];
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
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
    >
      <Svg
        width={width}
        height={365}
        viewBox="0 0 380 365"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path
          fill={night ? "#213f57" : "#d0efec"}
          d="M6 205Q12 56 124 41C174 34 201 0 275 17Q370 36 374 207Z"
        />
        {night ? (
          <G fill="#fff4be">
            <Path d="M273 48A27 27 0 1 0 308 82Q270 85 273 48" />
            {[
              [78, 116],
              [127, 75],
              [182, 107],
              [207, 60],
              [330, 120],
            ].map(([x, y]) => (
              <Path
                key={x}
                transform={`translate(${x} ${y})`}
                d="M0 -6L2 -1L6 0L2 2L0 7L-2 2L-6 0L-2 -1Z"
              />
            ))}
          </G>
        ) : (
          <G>
            <Circle cx={278} cy={78} r={42} fill="#fff7b2" opacity={0.65} />
            <Circle cx={278} cy={78} r={31} fill="#ffcf56" />
            <Path
              fill="#fffef2"
              d="M67 107Q68 92 90 94C98 66 138 71 140 94Q167 90 170 107ZM233 121Q235 108 251 109Q271 77 294 108Q321 101 328 121Z"
            />
          </G>
        )}
        <Path
          fill={night ? "#396864" : "#96c994"}
          d="M6 173Q79 97 191 171Q315 97 374 166V227H6Z"
        />
        <Path
          fill={night ? "#367357" : "#b4da87"}
          d="M2 185Q96 142 211 185T378 182V290H2Z"
        />
        <Path
          fill={night ? "#285f47" : "#99cc78"}
          d="M2 264C95 213 161 281 241 253Q330 227 378 258Q391 346 333 345C233 341 178 377 49 347Q-6 343 2 264"
        />
        {Array.from({ length: 28 }, (_, i) => (
          <Circle
            key={i}
            cx={18 + ((i * 89) % 343)}
            cy={198 + ((i * 47) % 143)}
            r={(i % 3) + 1.5}
            fill={["#fffbe1", tint, "#ff8771"][i % 3]}
          />
        ))}
      </Svg>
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
      {finale.map(({ seed, slot: i }) => (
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
