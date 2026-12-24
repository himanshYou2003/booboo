import React from "react";
import { View, useWindowDimensions } from "react-native";
import { FlatSvg } from "../../../components/FlatSvg";
import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

function wildflowers(right = false) {
  return (
    <G
      transform={right ? "translate(400 382) scale(-1 1)" : "translate(0 390)"}
    >
      <Path
        fill="#58ad79"
        d="M0 32V-60Q24 -46 23 -15Q36 -34 48 -27Q47 -7 35 3Q61 -13 86 1L93 34Z"
      />
      <Path
        fill="#99d564"
        d="M0 19V-26Q23 -23 29 1Q49 -13 63 9Q79 0 96 19L109 35Z"
      />
      <Path
        fill="#348e61"
        d="M0 7V-11Q13 -4 17 6Q20 -19 39 -20Q36 5 20 11Q39 0 54 13L51 26Z"
      />
      <Path
        fill="#c5eb76"
        d="M0 -54Q15 -37 19 -13Q5 -27 0 -54M24 -12Q34 -23 45 -24Q38 -11 24 -12M53 4Q60 -6 78 -1Q67 7 53 4"
      />
      {[
        [10, -29, 1],
        [29, -6, 0.76],
        [12, 3, 0.55],
        [60, 6, 0.53],
        [77, 12, 0.4],
      ].map(([x, y, k]) => (
        <G key={x} transform={`translate(${x} ${y}) scale(${k}) rotate(${x})`}>
          <Path
            d="M0 0C-13 -13 9 -16 0 0C11 -16 18 4 0 0C18 5 1 17 0 0C-1 17 -18 5 0 0C-18 4 -11 -16 0 0"
            fill="#fffef1"
          />
          <Circle r={3.2} fill="#ffb334" />
        </G>
      ))}
    </G>
  );
}

export const Daybreak = React.memo(function Daybreak({
  quiet = false,
}: {
  quiet?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const id = "day" + React.useId().replace(/[^a-z0-9]/gi, "");
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={{ position: "absolute", width, height }}
    >
      <FlatSvg
        cacheKey={`daybreak:${quiet}`}
        width={width}
        height={height}
        viewBox="0 0 400 800"
        preserveAspectRatio="none"
        accessible={false}
      >
        <Defs>
          <LinearGradient id={id} x2="0%" y2="100%">
            <Stop offset={0} stopColor="#a3e1f4" />
            <Stop offset={0.29} stopColor="#e1f7f4" />
            <Stop offset={0.47} stopColor="#fff3dc" />
            <Stop offset={0.58} stopColor="#fff9de" />
            <Stop offset={1} stopColor="#c5ebd1" />
          </LinearGradient>
          <LinearGradient id={id + "hills"} x2="0%" y2="100%">
            <Stop offset={0} stopColor="#83cfa1" />
            <Stop offset={1} stopColor="#cdf09e" />
          </LinearGradient>
          <LinearGradient id={id + "meadow"} x2="0%" y2="100%">
            <Stop offset={0} stopColor="#d5f499" />
            <Stop offset={0.33} stopColor="#effad5" />
            <Stop offset={0.6} stopColor="#dcf5c1" />
            <Stop offset={1} stopColor="#b2e4cd" />
          </LinearGradient>
        </Defs>
        <Rect width={400} height={800} fill={"url(#" + id + ")"} />
        <Path
          fill="#fff"
          opacity={0.58}
          d="M0 152Q24 144 40 165Q64 162 77 177Q92 177 107 184Q51 188 0 185ZM400 97Q376 92 361 113Q345 111 332 124Q310 126 300 132Q348 136 400 132Z"
        />
        <G
          transform={quiet ? "translate(0 301)" : undefined}
          opacity={quiet ? 0.26 : 1}
        >
          <Path
            fill={"url(#" + id + "hills)"}
            d="M0 353C96 359 148 431 260 443H0ZM400 344C319 348 266 423 117 444H400Z"
          />
          {wildflowers()}
          {wildflowers(true)}
          <Path
            fill={"url(#" + id + "meadow)"}
            d="M0 396C118 426 239 446 400 388V800H0Z"
          />
          <Path
            fill="#8ac65d"
            d="M34 424q-2 -8 -8 -11q8 1 10 7q0 -10 9 -13q-6 6 -6 16ZM348 421q0 -6 -7 -10q7 1 9 6q1 -8 8 -10q-5 5 -5 13Z"
          />
          <Path
            fill="#8fd4ac"
            opacity={0.27}
            d="M0 672Q67 736 249 800H0ZM400 646Q326 746 104 800H400Z"
          />
        </G>
      </FlatSvg>
    </View>
  );
});
