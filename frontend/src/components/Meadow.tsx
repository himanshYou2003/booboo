import React from "react";
import { View, useWindowDimensions } from "react-native";
import { FlatSvg } from "./FlatSvg";
import {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Path,
  G,
  Circle,
} from "react-native-svg";

export function Meadow({ night }: { night: boolean }) {
  const { width: w, height: h } = useWindowDimensions();
  const id = "sky" + React.useId().replace(/[^a-z0-9]/gi, "");
  return (
    <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
      <FlatSvg cacheKey={`meadow:${night}`} width={w} height={h}>
        <Defs>
          <LinearGradient id={id} x2="0%" y2="100%">
            <Stop offset={0} stopColor={night ? "#142449" : "#c6ede2"} />
            <Stop offset={0.36} stopColor={night ? "#24365c" : "#fcfbe3"} />
            <Stop offset={1} stopColor={night ? "#123d39" : "#d9f0ae"} />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill={"url(#" + id + ")"} />
        <Path
          d={`M0 ${h * 0.84} Q${w * 0.34} ${h * 0.69} ${w} ${h * 0.89}V${h}H0Z`}
          fill="#7ec976"
          opacity={0.14}
        />
        <Path
          d={`M0 ${h * 0.91} Q${w * 0.74} ${h * 0.72} ${w} ${h * 0.8}V${h}H0Z`}
          fill="#42a36d"
          opacity={0.12}
        />
        {[0, w].map((x) => (
          <G key={x} transform={`translate(${x} 0) scale(${x ? -1 : 1} 1)`}>
            {Array.from({ length: 12 }, (_, i) => (
              <G
                key={i}
                transform={`translate(${(i * 59) % Math.max(18, (w - 470) / 2)} ${(h * (i + 0.4)) / 13})`}
                opacity={0.44}
              >
                {i % 3 === 1 ? (
                  <>
                    <Path
                      d="M0 -3C-13 -12 -11 4 -3 1C-12 12 4 12 1 4C12 11 13 -5 4 -1C12 -13 -4 -13 0 -3"
                      fill="#fff"
                    />
                    <Circle r={3} fill="#ffb83b" />
                  </>
                ) : (
                  <Path
                    d="M0 0Q-9 -1 -10 -12Q0 -10 0 0Q0 -16 10 -17Q11 -5 0 0"
                    fill="#6ab076"
                  />
                )}
              </G>
            ))}
          </G>
        ))}
      </FlatSvg>
    </View>
  );
}
