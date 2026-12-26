import React from "react";
import { View, useWindowDimensions } from "react-native";
import { FlatSvg } from "../../../components/FlatSvg";
import { boardThemes, type BoardThemeId } from "../../../content/market";
import {
  Path,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  G,
  Circle,
  Ellipse,
} from "react-native-svg";

// Scatter tapered blades in small clumps. Batch by shade so a growing
// viewport adds path segments, not hundreds of native SVG components.
function grassPaths(width: number, height: number) {
  const layers = ["", "", ""];
  let seed = 41;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < Math.min(480, (width * height) / 1450); i++) {
    const x = Math.round(random() * width),
      y = Math.round(random() * height);
    const shade = i % 3;
    for (let j = 0; j < 3; j++) {
      const h = 3 + Math.floor(random() * 6),
        lean = j * 3 - 2;
      layers[shade] +=
        `M${x + j * 3} ${y}q0 -3 ${lean} -${h}q${2 - lean} ${h - 2} 2 ${h}Z`;
    }
  }
  return layers;
}

// Keep the valley horizon above the first row, even on short screens.
export const Valley = React.memo(function Valley({
  secret,
  theme,
}: {
  secret: boolean;
  theme?: string;
}) {
  const { width, height } = useWindowDimensions();
  const id = "valley" + React.useId().replace(/[^a-z0-9]/gi, "");
  const paint = (key: string) => "url(#" + id + key + ")";
  const horizon = Math.min(height * 0.243, 240);
  const grass = React.useMemo(
    () => grassPaths(width, height - horizon),
    [width, height, horizon],
  );
  const border = Math.min(width / 400, height / 720, 1.4);
  const palette =
    theme && theme in boardThemes
      ? boardThemes[theme as BoardThemeId]
      : boardThemes.meadow_classic;
  return (
    <View pointerEvents="none" style={{ position: "absolute", width, height }}>
      <FlatSvg
        cacheKey={`valley-sky:${secret}:${theme ?? "meadow_classic"}`}
        width={width}
        height={height}
      >
        <Defs>
          <LinearGradient id={id + "sky"} x2="0%" y2="100%">
            <Stop offset={0} stopColor={secret ? "#c2c4fd" : palette.sky[0]} />
            <Stop offset={0.6} stopColor={secret ? "#f9cbdd" : palette.sky[1]} />
            <Stop offset={1} stopColor={palette.sky[2]} />
          </LinearGradient>
          <RadialGradient
            id={id + "sun"}
            cx={203}
            cy={142}
            r={168}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset={0} stopColor="#fffcec" />
            <Stop offset={1} stopColor="#fff5c1" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={id + "lawn"} x2="0%" y2="100%">
            <Stop offset={0} stopColor={palette.lawn[0]} />
            <Stop offset={0.13} stopColor={palette.lawn[1]} />
            <Stop offset={0.46} stopColor={secret ? "#b4ecd5" : palette.lawn[2]} />
            <Stop offset={0.74} stopColor={palette.lawn[3]} />
            <Stop offset={1} stopColor={palette.lawn[4]} />
          </LinearGradient>
          <LinearGradient id={id + "leaf"} x2="55%" y2="100%">
            <Stop offset={0} stopColor="#b8e359" />
            <Stop offset={1} stopColor="#117454" />
          </LinearGradient>
        </Defs>

        <G transform={`scale(${width / 400} ${horizon / 210})`}>
          <Rect width={400} height={206} fill={paint("sky")} />
          <Ellipse cx={203} cy={142} rx={176} ry={152} fill={paint("sun")} />
          <Path
            fill="#ffffed"
            opacity={0.83}
            d="M0 65Q23 58 36 81Q60 71 71 90Q101 87 120 99H0ZM400 49Q370 41 359 66Q331 62 321 82Q296 77 270 93H400Z"
          />
          <Path
            fill="#fff"
            opacity={0.68}
            d="M0 120Q27 101 52 115Q78 105 99 123L161 128H0ZM400 118Q359 102 340 122L258 131H400Z"
          />
          <Path
            d="M0 97L41 129L65 113L113 151L147 139L211 174L275 135L301 148L360 102L400 128V198H0Z"
            fill="#94cfbe"
          />
          <Path
            d="M65 113L46 141L70 129L93 147ZM360 102L316 152L357 127L380 137Z"
            fill="#e1f5dd"
          />
          <Path
            d="M0 118Q44 129 104 164T223 174Q309 160 400 123V208H0Z"
            fill="#5eaf92"
          />
          <Path
            d="M0 148Q69 134 157 180Q301 125 400 162V208H0Z"
            fill="#8bc96b"
          />
          <Path
            d="M0 158Q66 144 186 195Q314 149 400 154V210H0Z"
            fill="#c7e87b"
          />
          <Path
            d="M0 169Q93 205 255 175Q350 160 400 174V211H0Z"
            fill="#94d378"
          />
          <Path
            d="M67 86q7 -3 12 4q2 -8 10 -9M96 71q4 -1 7 3q2 -5 7 -6M302 106q6 -3 9 2q2 -6 8 -7"
            fill="none"
            stroke="#447d73"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </G>
        <Path
          d={`M0 ${horizon * 0.94} Q${width * 0.35} ${horizon * 0.78} ${width} ${horizon * 0.97} V${height}H0Z`}
          fill={paint("lawn")}
        />
        {[-1, 1].map((side) => (
          <G
            key={side}
            transform={`translate(${side === 1 ? 0 : width} 0) scale(${side * border} ${border})`}
          >
            <G transform={`translate(0 ${(horizon / border) * 0.93})`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <G
                  key={i}
                  transform={`translate(${i * 15} ${i * 2}) scale(${1 - i * 0.17})`}
                >
                  <Path
                    d="M-22 5Q-39 -16 -24 -29Q-25 -47 -12 -43Q-3 -66 11 -44Q30 -46 25 -24Q39 -6 21 5Q-2 11 -22 5Z"
                    fill="#368f67"
                  />
                  <Path
                    d="M-25 -24Q-27 -45 -12 -43Q-3 -66 11 -44Q30 -46 25 -24Q14 -34 5 -24Q-4 -39 -25 -24"
                    fill="#92ce5e"
                  />
                </G>
              ))}
            </G>
          </G>
        ))}
        <G transform={`translate(0 ${horizon})`}>
          {grass.map((d, i) => (
            <Path
              key={i}
              d={d}
              fill={["#6aa541", "#fffbbc", "#88ba44"][i]}
              opacity={i === 1 ? 0.51 : 0.23}
            />
          ))}
        </G>
        {[-1, 1].map((side) => (
          <G
            key={side}
            transform={`translate(${side === 1 ? 0 : width} ${height}) scale(${side * border * 0.74} ${border * 0.86})`}
          >
            <Path
              d="M0 -160Q16 -149 7 -93Q39 -110 25 -49Q77 -60 69 -26Q109 -37 146 0H0Z"
              fill="#388e55"
            />
            {Array.from({ length: 18 }, (_, i) => {
              const x = i * 9,
                y = -135 * Math.pow(1 - i / 18, 4),
                a = ((i * 47) % 89) - 22;
              return (
                <G
                  key={i}
                  transform={`translate(${x} ${y}) rotate(${a}) scale(${1 - i * 0.022})`}
                >
                  <Path
                    d="M0 15Q-30 -20 4 -51Q23 -19 0 15"
                    fill={i % 3 ? paint("leaf") : "#2a965a"}
                  />
                  <Path d="M0 13Q-4 -18 4 -42Q0 -14 0 13" fill="#dde96c" />
                </G>
              );
            })}
            {[
              [8, -118, 8],
              [24, -72, 12],
              [50, -28, 9],
              [89, -19, 6],
              [132, -9, 5],
              [9, -28, 7],
            ].map(([x, y, r], i) => (
              <G
                key={i}
                transform={`translate(${x} ${y}) rotate(${side * 23}) scale(${r / 10})`}
              >
                <Path
                  d="M0 0C-19 -22 19 -22 0 0C17 -25 26 7 0 0C27 5 3 26 0 0C-3 26 -27 5 0 0C-26 7 -17 -25 0 0"
                  fill={
                    i % 3 === 1
                      ? "#ff8790"
                      : i % 3 === 2
                        ? "#ffe16b"
                        : "#fffce6"
                  }
                />
                <Circle r={4.5} fill="#ea9329" />
                <Circle cy={-1} r={3.5} fill="#ffe56e" />
              </G>
            ))}
          </G>
        ))}
      </FlatSvg>
    </View>
  );
});
