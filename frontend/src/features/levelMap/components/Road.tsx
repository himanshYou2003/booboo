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
        stroke="#685316"
        opacity={0.34}
        strokeWidth={stroke + 9}
        fill="none"
        transform="translate(2 5)"
      />
      <Path
        d={d}
        stroke="#ae702d"
        strokeWidth={stroke + 5}
        fill="none"
        transform="translate(0 3)"
      />
      <Path d={d} stroke="#fff2ba" strokeWidth={stroke + 4} fill="none" />
      <Path d={d} stroke="#edb970" strokeWidth={stroke} fill="none" />
      <Path d={d} stroke="#ffd995" strokeWidth={stroke - 5} fill="none" />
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
