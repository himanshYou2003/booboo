import React from "react";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { Flower, name } from "../../components/art";
import { seasonalFlowers, seasonalSpecies } from "../../content/season";
import { rewardNames } from "../botany/quests";

export const gardenName = (seed: number) =>
  seasonalSpecies[seasonalFlowers.indexOf(seed)] ??
  rewardNames[seed] ??
  name(seed);

// Each corolla has a distinct silhouette, petal count and inner whorl.
const blossoms = [
  [
    5,
    "M50 56C24 33 27 0 45 6L50 13L55 6C74 2 76 34 50 56Z",
    "#ff8eae",
    "#fff3db",
    "#ad416c",
  ],
  [
    5,
    "M50 54Q9 44 28 21Q24 11 39 13Q46 1 61 7Q78 7 69 33Z",
    "#ff6047",
    "#ffce4a",
    "#ae2c49",
  ],
  [
    4,
    "M50 55C33 40 47 16 29 5Q57 9 62 28L62 40Z",
    "#d558ac",
    "#a4faff",
    "#682967",
  ],
  [
    13,
    "M50 57Q35 31 43 10L47 6L51 9L55 6Q68 26 50 57Z",
    "#ff992a",
    "#fff666",
    "#b14b25",
  ],
  [
    6,
    "M50 56Q29 42 35 25L50 4L65 25Q71 42 50 56Z",
    "#ecfcff",
    "#72e5ff",
    "#4885bb",
  ],
  [
    8,
    "M49 51Q22 39 32 10Q51 32 62 4Q76 36 49 51Z",
    "#ffcf42",
    "#ff7936",
    "#b64c1d",
  ],
  [
    5,
    "M50 56Q32 26 42 24L50 2L58 24Q68 26 50 56Z",
    "#8373f2",
    "#6affda",
    "#3c428a",
  ],
  [
    9,
    "M50 56C12 15 57 -14 60 23Q63 43 50 56Z",
    "#ffd8eb",
    "#fffdf1",
    "#834683",
  ],
] as const;

export function GardenFlower({ seed, size }: { seed: number; size: number }) {
  const index = seasonalFlowers.indexOf(seed);
  if (index < 0) return <Flower size={size} seed={seed} layer />;
  const [count, d, color, light, edge] = blossoms[index];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx={50} cy={58} rx={39} ry={37} fill="#203949" opacity={0.18} />
      {[1, 0.63].map((scale) => (
        <G
          key={scale}
          transform={`translate(50 50) scale(${scale}) rotate(${scale === 1 ? 0 : 180 / count}) translate(-50 -50)`}
        >
          {Array.from({ length: count }, (_, i) => (
            <G key={i} transform={`rotate(${(360 * i) / count} 50 50)`}>
              <Path
                d={d}
                fill={scale === 1 ? color : light}
                stroke={edge}
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              <Path
                d="M49 44Q45 23 49 20L52 40Z"
                fill={scale === 1 ? light : color}
                opacity={0.77}
              />
            </G>
          ))}
        </G>
      ))}
      <Circle
        cx={50}
        cy={50}
        r={14}
        fill="#ffb62d"
        stroke={edge}
        strokeWidth={2.5}
      />
      <Ellipse cx={46} cy={45} rx={6} ry={3.5} fill="#fff4ba" />
      {index === 1 && (
        <Path
          d="M52 48Q70 37 72 16M67 18L76 21"
          stroke="#ffeb73"
          strokeWidth={5}
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}

const silhouettes = [
  "M45 51C-3 -24 -6 53 22 56Q-3 88 45 76M55 51C103 -24 106 53 78 56Q103 88 55 76",
  "M38 39Q22 27 4 32Q13 67 39 68M62 39Q78 27 96 32Q87 67 61 68M50 76Q37 98 77 86L59 69",
  "M22 52Q43 30 49 3Q61 28 79 47L82 65Q55 83 21 65Z",
  "M19 52L10 9L42 27H58L90 9L81 52L93 64L72 71H28L7 64Z",
  "M28 41C-12 -2 34 -15 44 37M72 41C112 -2 66 -15 56 37",
  "M28 40Q9 32 15 8Q26 25 33 11Q52 37 67 11Q74 25 85 8Q91 32 72 40M35 70L27 94L51 79L74 94L65 70",
  "M60 70Q93 91 88 36Q76 38 72 15Q95 17 90 25L97 15Q106 98 47 82Z",
  "M27 45L5 39L20 61L4 61L33 77M73 45L95 39L80 61L96 61L67 77M30 38L14 8L44 31M70 38L86 8L56 31",
];
const suit = [
  "#ff99c9",
  "#57e0df",
  "#69bdf2",
  "#ff9850",
  "#dcf4ff",
  "#ffbd28",
  "#8878e8",
  "#aff4b9",
];
export function SeasonVisitor({
  season,
  size,
}: {
  season: number;
  size: number;
}) {
  const base = suit[season],
    ink = "#313652";
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G fill={base} stroke={ink} strokeWidth={3.5} strokeLinejoin="round">
        <Path d={silhouettes[season]} />
        <Ellipse
          cx={50}
          cy={56}
          rx={season === 0 ? 25 : 32}
          ry={season === 1 ? 22 : 29}
        />
      </G>
      <Ellipse
        cx={50}
        cy={63}
        rx={season === 0 ? 21 : 26}
        ry={17}
        fill="#fff9da"
      />
      {[38, 62].map((x) => (
        <G key={x}>
          <Ellipse cx={x} cy={56} rx={4} ry={6} fill={ink} />
          <Circle cx={x + 1} cy={54} r={1.6} fill="white" />
          <Ellipse
            cx={x + (x < 50 ? -3 : 3)}
            cy={65}
            rx={4}
            ry={2}
            fill="#ff948b"
          />
        </G>
      ))}
      <Path
        d="M45 65Q50 71 55 65"
        fill="none"
        stroke={ink}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M50 27L53 34L60 36L53 38L50 45L47 38L40 36L47 34Z"
        fill="#fff788"
      />
      {season === 0 && (
        <Path
          d="M43 31Q41 15 28 16M57 31Q59 15 72 16"
          fill="none"
          stroke={ink}
          strokeWidth={3}
        />
      )}
    </Svg>
  );
}
