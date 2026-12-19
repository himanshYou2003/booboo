import React from "react";
import { Circle, Ellipse, G, Path } from "react-native-svg";
import { colors } from "../../theme/colors";

const outline = {
  stroke: colors.forest,
  strokeWidth: 3,
  strokeLinejoin: "round",
} as const;
const cream = colors.paper;

function Pair({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <G transform="translate(100 0) scale(-1 1)">{children}</G>
    </>
  );
}

function Head({ fill }: { fill: string }) {
  return (
    <>
      <Path
        fill={fill}
        {...outline}
        d="M50 23C27 23 12 38 12 59C12 78 29 86 50 86S88 78 88 59C88 38 73 23 50 23Z"
      />
      <Path
        fill={colors.forest}
        opacity={0.1}
        d="M14 59Q22 79 50 79T86 59C86 77 69 84 50 84S14 77 14 59"
      />
      <Path
        d="M27 38Q32 32 41 31"
        stroke="white"
        strokeWidth={4}
        strokeLinecap="round"
        opacity={0.7}
      />
    </>
  );
}

export function AnimalBody({ id }: { id: string }) {
  switch (id) {
    case "bunny":
      return (
        <>
          <Pair>
            <Path {...outline} fill={cream} d="M27 38C-1 1 37 -13 43 30Z" />
            <Path fill="#ff9fb4" d="M30 31C14 6 32 4 37 29Z" />
          </Pair>
          <Head fill="#fff4ef" />
          <Ellipse cx={50} cy={68} rx={15} ry={11} fill="white" />
        </>
      );
    case "fox":
      return (
        <>
          <Path
            {...outline}
            fill="#ff9143"
            d="M14 44Q8 27 12 11Q15 5 37 25Q50 21 63 25Q85 5 88 11Q92 27 86 44L95 56L88 58L92 65Q74 85 50 88Q26 85 8 65L12 58L5 56Z"
          />
          <Pair>
            <Path fill="#994634" d="M19 37Q15 25 17 18L31 29Z" />
            <Path fill={cream} d="M11 64Q32 51 50 64V86Q28 83 11 64" />
            <Path fill="#ffcf76" d="M39 32Q42 47 50 56V30Z" />
          </Pair>
          <Ellipse cx={34} cy={36} rx={5} ry={2.5} fill="#ffe7af" />
        </>
      );
    case "cat":
      return (
        <>
          <Path
            {...outline}
            fill="#ffc36a"
            d="M12 59L14 16Q15 7 35 25Q50 21 65 25Q85 7 86 16L88 59C88 96 12 96 12 59Z"
          />
          <Pair>
            <Path fill="#ff8c82" d="M20 37L21 21L32 30Z" />
            <Path
              fill="#db7638"
              d="M15 46Q38 51 15 53ZM15 56Q34 59 15 61ZM36 27Q44 46 43 26Z"
            />
          </Pair>
          <Path fill="#db7638" d="M46 25Q50 52 54 25Z" />
          <Ellipse fill={cream} cx={50} cy={69} rx={17} ry={11} />
          <Ellipse fill="#fff3bc" cx={30} cy={38} rx={5} ry={3} />
        </>
      );
    case "panda":
      return (
        <>
          <Pair>
            <Circle {...outline} fill="#37485d" cx={23} cy={29} r={16} />
            <Ellipse fill="#74869a" cx={19} cy={22} rx={6} ry={3} />
          </Pair>
          <Head fill="white" />
          <Pair>
            <Ellipse
              fill="#617287"
              cx={34}
              cy={53}
              rx={11}
              ry={13}
              transform="rotate(32 34 53)"
            />
          </Pair>
        </>
      );
    case "bear":
      return (
        <>
          <Pair>
            <Circle {...outline} fill="#da8747" cx={22} cy={29} r={16} />
            <Circle fill="#ffcc99" cx={22} cy={29} r={9} />
          </Pair>
          <Head fill="#efa65e" />
          <Ellipse fill="#ffe6b4" cx={50} cy={67} rx={16} ry={13} />
        </>
      );
    case "frog":
      return (
        <>
          <Path
            {...outline}
            fill="#91df63"
            d="M14 44C8 15 39 9 46 29H54C61 9 92 15 86 44C106 68 83 86 50 86S-6 68 14 44Z"
          />
          <Pair>
            <Path fill="#dcffad" d="M21 55C16 15 47 19 45 55Q34 65 21 55" />
            <Ellipse fill="white" cx={28} cy={35} rx={5} ry={3} />
            <Circle fill="#52b657" cx={17} cy={54} r={3} />
          </Pair>
          <Path fill="#ebffb8" d="M17 69Q50 48 83 69C75 89 25 89 17 69" />
        </>
      );
    case "axolotl":
      return (
        <>
          <Pair>
            <Path
              {...outline}
              fill="#ff6990"
              d="M26 39C6 -3 -6 23 14 43C-3 33 -1 57 13 57C-5 74 10 84 24 64Z"
            />
            <Path
              fill="none"
              stroke="#ffc8d7"
              strokeWidth={3}
              strokeLinecap="round"
              d="M11 28L20 41M7 48L16 51M9 69L16 62"
            />
          </Pair>
          <Head fill="#ffb9d6" />
          <Pair>
            <Circle fill="#ef729b" cx={46} cy={40} r={2} />
            <Circle fill="#ef729b" cx={40} cy={37} r={1.5} />
          </Pair>
        </>
      );
    case "duck":
      return (
        <>
          <Path
            {...outline}
            fill="#ffdb49"
            d="M13 52Q15 30 39 24Q26 8 48 17Q65 1 59 24Q84 28 87 52C101 72 79 87 50 87S-1 72 13 52Z"
          />
          <Path fill="#fff69d" d="M15 64Q49 90 85 64C81 91 19 91 15 64" />
          <Path
            {...outline}
            fill="#ff942e"
            d="M33 66Q33 59 50 58Q67 59 67 66C67 78 33 78 33 66Z"
          />
          <Ellipse
            fill="#fffad2"
            cx={34}
            cy={34}
            rx={7}
            ry={3}
            transform="rotate(-24 34 34)"
          />
        </>
      );
    case "turtle":
      return (
        <>
          <Path
            {...outline}
            fill="#37976b"
            d="M6 65C-1 -5 101 -5 94 65Q50 85 6 65Z"
          />
          <Path
            fill="#84ce68"
            stroke={colors.forest}
            strokeWidth={3}
            d="M36 14L50 10L64 14L69 27L50 37L31 27ZM31 27L13 32M69 27L87 32"
          />
          <Head fill="#91e5af" />
          <Path fill="#efffbf" d="M19 71Q50 50 81 71Q74 84 50 84T19 71" />
          <Pair>
            <Circle fill="#42b794" cx={22} cy={51} r={3} />
            <Circle fill="#42b794" cx={26} cy={45} r={2} />
          </Pair>
        </>
      );
    case "otter":
      return (
        <>
          <Pair>
            <Circle {...outline} fill="#ae684b" cx={15} cy={45} r={11} />
            <Circle fill="#703f37" cx={15} cy={45} r={6} />
          </Pair>
          <Head fill="#be7957" />
          <Path
            fill="#ffe2b8"
            d="M16 62Q34 58 42 55Q50 51 58 55Q66 58 84 62C81 91 19 91 16 62Z"
          />
          <Pair>
            <Path
              stroke={colors.forest}
              strokeWidth={3}
              strokeLinecap="round"
              d="M22 69L6 72M23 74L11 81"
            />
            <Ellipse fill={cream} cx={42} cy={66} rx={9} ry={8} />
          </Pair>
        </>
      );
    default:
      return null;
  }
}
