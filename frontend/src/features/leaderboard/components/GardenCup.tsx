import React from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  G,
  Ellipse,
  Rect,
} from "react-native-svg";
import { Flower, Butterfly } from "../../../components/art";

export const GardenCup = React.memo(function GardenCup({
  width,
}: {
  width: number;
}) {
  const id = "cup" + React.useId().replace(/[^a-z0-9]/gi, "");
  const gold = "url(#" + id + ")";
  const scale = width / 340;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={{ width, height: 202 * scale }}
    >
      <Svg width={width} height={202 * scale} viewBox="0 0 340 202">
        <Defs>
          <LinearGradient id={id} x2="100%" y2="0%">
            <Stop offset={0} stopColor="#ed8611" />
            <Stop offset={0.22} stopColor="#ffd642" />
            <Stop offset={0.35} stopColor="#fff496" />
            <Stop offset={0.57} stopColor="#ffce2b" />
            <Stop offset={0.86} stopColor="#f7a216" />
            <Stop offset={1} stopColor="#ffe562" />
          </LinearGradient>
        </Defs>
        <Ellipse
          cx={170}
          cy={182}
          rx={127}
          ry={11}
          fill="#508952"
          opacity={0.2}
        />
        {[-1, 1].map((d) => (
          <G key={d} transform={`translate(170 0) scale(${d} 1)`}>
            <Path
              fill="#ef8064"
              d="M36 74Q84 90 93 131L105 115L126 120Q91 78 36 65"
            />
            <Path
              d="M41 46H75C114 46 92 100 38 101"
              stroke="#ab591b"
              strokeWidth={17}
              fill="none"
              strokeLinejoin="round"
            />
            <Path
              d="M41 44H75C114 44 92 98 38 99"
              stroke={gold}
              strokeWidth={12}
              fill="none"
            />
            <Path
              d="M62 40H79Q95 41 89 56"
              fill="none"
              stroke="#fff7b9"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Path
              d="M32 179Q103 158 133 95"
              fill="none"
              stroke="#357451"
              strokeWidth={3}
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <G
                key={i}
                transform={`translate(${[52, 78, 100, 118, 130][i]} ${[172, 159, 143, 124, 102][i]}) rotate(${48 - i * 8}) scale(${1 - i * 0.08})`}
              >
                <Path
                  fill="#30865e"
                  d="M0 3Q-34 -6 -20 -40Q3 -25 0 3M0 3Q9 -24 34 -21Q26 3 0 3"
                />
                <Path
                  fill="#82c755"
                  d="M0 3Q-34 -6 -20 -40Q-18 -15 0 3M0 3Q9 -24 34 -21Q12 -13 0 3"
                />
              </G>
            ))}
          </G>
        ))}
        <Path
          d="M156 110Q160 139 139 149V157H201V149Q180 139 184 110Z"
          fill={gold}
          stroke="#b96721"
          strokeWidth={3}
        />
        <Path
          d="M108 31C108 159 232 159 232 31Z"
          fill={gold}
          stroke="#ad6119"
          strokeWidth={4}
        />
        <Path
          d="M116 46Q121 99 158 115Q130 94 129 46Z"
          fill="#fffad1"
          opacity={0.74}
        />
        <Path
          d="M218 48Q211 104 168 120Q219 115 229 48Z"
          fill="#e9830f"
          opacity={0.8}
        />
        <Rect
          x={100}
          y={23}
          width={140}
          height={19}
          rx={9}
          fill={gold}
          stroke="#ae6016"
          strokeWidth={3}
        />
        <Path
          d="M110 28H228"
          stroke="#fff9b5"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <Path
          d="M170 51L178 66L195 69L183 82L185 99L170 91L155 99L157 82L145 69L162 66Z"
          stroke="#cc720e"
          strokeWidth={4}
          strokeLinejoin="round"
          fill="#fff6b5"
        />
        <Path d="M170 55V79L154 72L164 70Z" fill="#fffefa" />
        <Rect
          x={149}
          y={123}
          width={42}
          height={10}
          rx={5}
          fill={gold}
          stroke="#ab591b"
          strokeWidth={2}
        />
        <Path
          d="M131 151H209L219 179H121Z"
          fill="#226457"
          stroke="#133e34"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <Rect
          x={116}
          y={175}
          width={108}
          height={9}
          rx={4}
          fill={gold}
          stroke="#925724"
          strokeWidth={2}
        />
        <Rect x={138} y={157} width={64} height={12} rx={3} fill={gold} />
        <Path
          d="M149 163H191"
          stroke="#b46c1a"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {[
          [77, 22, 1],
          [280, 39, 0.7],
          [253, 12, 0.45],
          [303, 84, 0.55],
          [30, 70, 0.6],
          [121, 94, 0.45],
        ].map(([x, y, k]) => (
          <Path
            key={x}
            transform={`translate(${x} ${y}) scale(${k})`}
            d="M0 -16Q1 -2 11 0Q1 1 0 16Q-1 2 -11 0Q-1 -1 0 -16"
            fill="#ffc222"
            stroke="#fffefa"
            strokeWidth={2}
          />
        ))}
      </Svg>
      {[
        [88, 158, 52, 0],
        [54, 169, 33, 2],
        [117, 178, 36, 1],
        [249, 158, 53, 4],
        [285, 166, 34, 3],
        [220, 177, 38, 2],
      ].map(([x, y, size, seed]) => (
        <View
          key={x}
          style={{
            position: "absolute",
            left: (x - size / 2) * scale,
            top: (y - size / 2) * scale,
          }}
        >
          <Flower seed={seed} size={size * scale} />
        </View>
      ))}
      <View
        style={{
          position: "absolute",
          left: 37 * scale,
          top: 43 * scale,
          transform: [{ rotate: "-23deg" }],
        }}
      >
        <Butterfly seed={3} size={32 * scale} />
      </View>
    </View>
  );
});
