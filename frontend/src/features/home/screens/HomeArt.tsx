import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, {
  Defs,
  Path,
  LinearGradient,
  Stop,
  Ellipse,
} from "react-native-svg";

export function ScoreRibbon() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 70"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="gardenRibbon" x2="0%" y2="100%">
            <Stop stopColor="#207460" />
            <Stop offset={0.52} stopColor="#125542" />
            <Stop offset="1" stopColor="#093b32" />
          </LinearGradient>
        </Defs>
        <Path
          d="M26 16L1 12L10 38L1 61L31 68H329L359 61L350 38L359 12L334 16Z"
          stroke="#114637"
          strokeWidth="2"
          fill="#1f7961"
        />
        <Path d="M15 58L31 68V50H329V68L345 58" fill="#082f27" />
        <Path
          d="M15 6Q180 -3 345 6V61Q180 70 15 61Z"
          stroke="#133d2b"
          strokeWidth="4"
          fill="url(#gardenRibbon)"
        />
        <Path
          d="M16 6Q180 -3 344 6V60Q180 69 16 60Z"
          stroke="#ffe19a"
          strokeWidth="1.6"
          fill="none"
        />
      </Svg>
    </View>
  );
}

export function PlayFinish() {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: 40, overflow: "hidden" },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 300 70"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="playGold" x2="0%" y2="100%">
            <Stop stopColor="#fff7a8" />
            <Stop offset={0.42} stopColor="#ffda56" />
            <Stop offset="1" stopColor="#ffa72d" />
          </LinearGradient>
        </Defs>
        <Path d="M0 0H300V70H0Z" fill="url(#playGold)" />
        <Path
          d="M10 18Q20 3 40 4H260Q280 4 290 18Q260 8 150 10Q40 8 10 18"
          fill="#fffcec"
          opacity={0.75}
        />
        <Ellipse
          cx="20"
          cy="21"
          rx="8"
          ry="3"
          rotation={-38}
          origin="20,21"
          fill="white"
        />
        <Path
          d="M272 25Q273 37 282 38Q273 39 272 51Q271 39 262 38Q271 37 272 25"
          fill="#fff9cc"
        />
      </Svg>
    </View>
  );
}

export function TrailMap() {
  return (
    <Svg width={30} height={30} viewBox="0 0 32 32">
      <Path
        d="M2 8L11 5L21 9L30 6V25L21 28L11 24L2 27Z"
        fill="#ffdf85"
        stroke="#62472b"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M11 6L21 10V27L11 23Z" fill="#fff5bf" />
      <Path d="M3 19L11 15L21 21L29 17V24L21 27L11 23L3 26Z" fill="#99cd65" />
      <Path
        d="M6 22Q9 11 14 17T23 14"
        stroke="#315639"
        strokeWidth={2}
        strokeDasharray="2 2"
        fill="none"
      />
      <Path
        d="M23 16C6 -2 40 -2 23 16Z"
        fill="#fc7161"
        stroke="#81352c"
        strokeWidth={1.5}
      />
      <Ellipse cx="23" cy="7" rx="2" ry="2" fill="white" />
    </Svg>
  );
}
