import React from "react";
import { View } from "react-native";
import { FlatSvg } from "./FlatSvg";
import { Path, G, Defs, LinearGradient, Stop } from "react-native-svg";

export function Logo({ width }: { width: number }) {
  const id = "logo" + React.useId().replace(/[^a-z0-9]/gi, "");
  const o =
    "M30 0C-10 0 -10 72 30 72C70 72 70 0 30 0ZM30 17C43 17 43 55 30 55C17 55 17 17 30 17Z";
  const letters: [number, number, number, string][] = [
    [
      10,
      18,
      -8,
      "M2 4Q2 1 7 1H32C59 1 62 27 48 34C67 44 57 71 34 71H7Q2 71 2 66ZM22 16V28H29C39 28 39 16 29 16ZM22 42V56H30C41 56 41 42 30 42Z",
    ],
    [
      72,
      10,
      -4,
      "M2 5Q2 1 6 1H19Q23 1 23 6V52H45Q50 52 50 57V67Q50 71 45 71H7Q2 71 2 66Z",
    ],
    [126, 6, 0, o],
    [190, 7, 4, o],
    [
      254,
      12,
      8,
      "M0 67L4 5Q4 1 9 1H22Q25 1 27 6L36 29L45 5Q47 1 50 1H63Q67 1 67 6L72 66Q72 71 67 71H55Q51 71 51 67L49 37L41 55Q36 64 31 55L22 37L20 67Q20 71 16 71H5Q0 71 0 67Z",
    ],
  ];
  return (
    <View accessible accessibilityLabel="BLOOM" accessibilityRole="header">
      <FlatSvg
        sprite
        cacheKey="logo"
        width={width}
        height={width * 0.33}
        viewBox="0 0 347 114"
      >
        <Defs>
          <LinearGradient id={id} x2="0%" y2="100%">
            <Stop offset={0} stopColor="#fffdeb" />
            <Stop offset={0.43} stopColor="#ffedcd" />
            <Stop offset={1} stopColor="#ff999c" />
          </LinearGradient>
        </Defs>
        {[9, 5, 0].map((y) => (
          <G transform={`translate(0 ${y})`} key={y}>
            {letters.map(([x, top, rotation, d]) => (
              <Path
                key={x}
                transform={`translate(${x} ${top}) rotate(${rotation} 30 36)`}
                d={d}
                fillRule="evenodd"
                strokeLinejoin="round"
                strokeWidth={y ? 9 : 3.5}
                stroke={y ? "#174637" : "#853950"}
                fill={y === 9 ? "#174637" : y ? "#cc5472" : "url(#" + id + ")"}
              />
            ))}
          </G>
        ))}
      </FlatSvg>
    </View>
  );
}
