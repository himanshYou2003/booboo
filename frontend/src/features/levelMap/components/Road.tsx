import React from "react";
import Svg, { Path } from "react-native-svg";
export type RoadProps = {
  width: number;
  height: number;
  stroke: number;
  d: string;
};
export function Road({ width, height, stroke, d }: RoadProps) {
  return (
    <Svg width={width} height={height}>
      <Path
        d={d}
        stroke="#fff8dc"
        strokeWidth={stroke + 5}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={d}
        stroke="#ffe39c"
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={d}
        stroke="#fff8ce"
        strokeWidth={4}
        strokeDasharray="4 12"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
