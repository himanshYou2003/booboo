import { t } from "./theme";
import React from "react";
import Svg, {
  Path,
  Circle,
  G,
  Defs,
  LinearGradient,
  Stop,
  Ellipse,
  Rect,
} from "react-native-svg";
export const ink = t.ink,
  cream = t.paper;
const palettes = [
  ["#ffb09b", "#f35361", "#ba3146"],
  ["#dbbeff", "#9561dc", "#7044ae"],
  ["#ffe47a", "#ffae18", "#e57614"],
  ["#93ddff", "#3999e3", "#2164b9"],
  ["#ffb8e0", "#e6529e", "#b83174"],
  ["#9aeacf", "#27bb9f", "#147850"],
  ["#ffcc80", "#ff8249", "#d34932"],
  ["#b6baff", "#666dd7", "#4644af"],
];
export const species = [
  "Cosmos",
  "Lotus",
  "Poppy",
  "Starbell",
  "Dahlia",
  "Orchid",
  "Iris",
  "Sunburst",
];
export const name = (seed: number) =>
  ["Honey", "Sky", "Coral", "Twilight", "Wild", "Dew", "Silk", "Velvet"][
    seed % 8
  ] +
  " " +
  species[(seed >>> 5) % 8];
export function Flower({
  seed,
  size = 52,
  layer = false,
}: {
  seed: number;
  size?: number;
  layer?: boolean;
}) {
  const [tip, base, edge] = palettes[seed % 8];
  const accent = palettes[(seed >>> 12) % 8];
  const id = "petal" + React.useId().replace(/[^a-z0-9]/gi, "");
  const kind = seed < 4 ? seed : (seed >>> 5) % 8;
  const count = [8, 9, 7, 6, 12, 5, 6, 15][kind];
  const petal = [
    "M0 2C-3 -8 -29 -47 -6 -46Q0 -43 6 -46C29 -47 3 -8 0 2",
    "M0 2Q-28 -26 0 -48Q28 -26 0 2",
    "M0 2C-21 -12 -26 -47 -7 -45Q0 -49 7 -45C26 -47 21 -12 0 2",
    "M0 3C-4 -7 -34 -26 -12 -42Q0 -52 12 -42C34 -26 4 -7 0 3",
    "M0 0Q-19 -32 0 -47Q19 -32 0 0",
    "M0 0C-44 -23 -18 -54 0 -42C18 -54 44 -23 0 0",
    "M0 0Q-31 -35 0 -47Q31 -35 0 0",
    "M0 0Q-13 -37 0 -48Q13 -37 0 0",
  ][kind];
  const petals = (inner = false) =>
    Array.from({ length: count }, (_, i) => (
      <G key={i} rotation={(360 * i) / count}>
        <Path
          d={petal}
          fill={"url(#" + id + (inner ? "inner" : "") + ")"}
          stroke={inner ? accent[2] : edge}
          strokeWidth={1.1}
        />
        {layer && inner && <Circle cy={-32} r={2.2} fill="#fff7c4" />}
        <Path d="M-2 -10 Q0 -43 2 -10" fill="#fff" opacity={0.36} />
      </G>
    ));
  return (
    <Svg width={size} height={size} viewBox="-52 -52 104 104">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor={tip} />
          <Stop offset={0.55} stopColor={base} />
          <Stop offset="1" stopColor={edge} />
        </LinearGradient>
        <LinearGradient id={id + "inner"} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor={accent[0]} />
          <Stop offset={0.55} stopColor={base} />
          <Stop offset="1" stopColor={accent[2]} />
        </LinearGradient>
      </Defs>
      <Ellipse cy={6} rx={43} ry={44} fill="#743517" opacity={0.1} />
      <G rotation={seed % 39}>
        {petals()}
        {layer && (
          <G rotation={180 / count} scale={0.58 + ((seed >>> 16) % 15) / 100}>
            {petals(true)}
          </G>
        )}
      </G>
      <Circle r={16} fill="#a65519" />
      <Circle cy={-1} r={14} fill="#ffbc23" />
      <Circle
        cy={-4}
        r={10}
        fill={layer && seed % 3 === 1 ? "#fff2c2" : "#ffe779"}
      />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <Circle
          key={a}
          cx={Math.cos((a * Math.PI) / 180) * 10}
          cy={Math.sin((a * Math.PI) / 180) * 10 - 1}
          r={1.9}
          fill="#fff6b4"
        />
      ))}
    </Svg>
  );
}
export function Butterfly({
  seed,
  size = 34,
}: {
  seed: number;
  size?: number;
}) {
  const [light, main] = palettes[seed % 8];
  return (
    <Svg width={size} height={size} viewBox="-25 -25 50 50">
      {[1, -1].map((d) => (
        <G key={d} scaleX={d} stroke="#403254" strokeWidth={1.8}>
          <Path
            fill={main}
            d="M0 3C-5 -11 -26 -25 -22 -7Q-20 4 -9 5C-28 17 -3 25 0 3Z"
          />
          <Circle
            cx={-14}
            cy={-6}
            r={4}
            fill={seed > 7 ? palettes[(seed >>> 12) % 8][0] : light}
            stroke="none"
          />
          <Path d="M0 0Q0 -12 -6 -13" />
        </G>
      ))}
      <Ellipse rx={2} ry={8} fill="#403254" />
    </Svg>
  );
}
const icons = {
  home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  play: "M7 4L20 12L7 20Z",
  user: "M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7 M4 21Q4 14 12 14Q20 14 20 21Z",
  cup: "M6 3H18V8Q18 15 12 15Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17",
  back: "M14 5L7 12L14 19",
  next: "M9 5L16 12L9 19",
  calendar: "M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H9M14 15H15",
  history: "M3 10A9 9 0 1 1 4 17M3 4V10H9M12 7V12L15 14",
  star: "M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z",
  share: "M12 15V2M7 7L12 2L17 7M5 11H3V21H21V11H19",

  undo: "M9 5L3 11L9 17M4 11H14C22 11 22 21 15 21",
  restart: "M3 10A9 9 0 1 1 5 18M3 4V10H9",
  hint: "M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17ZM10 21H14M12 17V12M10 10L12 12L14 10",
  garden: "M12 22V12C4 12 2 8 2 3Q13 3 12 12M12 17Q12 7 22 7Q22 17 12 17",
  sound: "M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10",
  help: "M8 8A4 4 0 1 1 14 11.5Q12 12 12 15M12 19V19.4",
  down: "M6 9L12 15L18 9",
  close: "M6 6L18 18M6 18L18 6",
  grid: "",
};
export type IconName = keyof typeof icons;
export function Icon({
  icon,
  color = ink,
  size = 23,
}: {
  icon: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon === "grid" ? (
        [0, 1, 2, 3].map((i) => (
          <Rect
            key={i}
            x={3 + (i % 2) * 11}
            y={3 + Math.floor(i / 2) * 11}
            width={7}
            height={7}
            rx={2}
          />
        ))
      ) : (
        <Path d={icons[icon]} />
      )}
    </Svg>
  );
}
export function Pip() {
  return (
    <Svg width={32} height={34} viewBox="0 0 40 42">
      <Path
        d="M19 15Q20 3 34 3Q32 14 19 15Q9 15 7 6Q16 5 19 15"
        fill="#49843d"
      />
      <Path
        fill="#b6dc73"
        stroke="#639849"
        strokeWidth={1.5}
        d="M20 12C-1 12 -5 39 20 39C45 39 41 12 20 12"
      />
      <Circle cx={13} cy={25} r={2} fill={ink} />
      <Circle cx={27} cy={25} r={2} fill={ink} />
      <Path d="M17 29Q20 33 23 29" fill="none" stroke={ink} strokeWidth={1.7} />
    </Svg>
  );
}
