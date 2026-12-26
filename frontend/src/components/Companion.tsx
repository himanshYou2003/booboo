import React from "react";
import Svg, { G, Path, Ellipse, Circle } from "react-native-svg";
import { CompanionFace } from "./CompanionFace";
import { AnimalBody } from "./AnimalBody";
import { companionFor, type CompanionId } from "../content/companions";

const ink = "#183e34";
function Body({ id }: { id: CompanionId }) {
  switch (id) {
    case "pip":
      return (
        <>
          <Path
            fill="#53b64d"
            d="M49 33Q12 34 12 8Q39 3 49 33Q52 3 87 4Q85 30 49 33Z"
          />
          <Path d="M27 16L49 33L72 14" stroke="#287746" fill="none" />
          <Path fill="#90d845" d="M50 25C0 25 -14 93 50 93S100 25 50 25Z" />
          <Ellipse
            cx={50}
            cy={56}
            rx={36}
            ry={28}
            stroke="none"
            fill="#cbf477"
          />
        </>
      );
    case "mushroom":
      return (
        <>
          <Path d="M19 42Q-4 93 50 93T81 42Z" fill="#fff2c9" />
          <Path
            d="M4 40C8 -5 89 -10 96 40Q96 53 76 44Q50 33 24 44Q4 53 4 40Z"
            fill="#ff5561"
          />
          <G fill="#fff6da" stroke="none">
            <Circle cx={49} cy={20} r={10} />
            <Circle cx={21} cy={30} r={6} />
            <Circle cx={79} cy={30} r={6} />
          </G>
        </>
      );
    case "acorn":
      return (
        <>
          <Path fill="#ffbd63" d="M15 35Q11 83 50 95Q89 83 85 35Z" />
          <Path fill="#985632" d="M43 22Q43 2 62 5L63 12Q53 12 54 23Z" />
          <Path
            fill="#ca7944"
            d="M8 41Q13 14 50 16Q87 14 92 41Q82 48 71 39Q61 44 50 38Q39 44 29 39Q18 48 8 41Z"
          />
          <Path d="M28 29l4 3m13 -6l4 3m15 -1l4 3" stroke="#86472b" />
        </>
      );
    case "cactus":
      return (
        <>
          <Path
            fill="#49c696"
            d="M22 60Q12 61 14 48Q8 37 3 48Q0 75 23 73M78 56Q88 56 86 41Q92 30 97 41Q100 71 78 69"
          />
          <Ellipse cx={50} cy={55} rx={32} ry={39} fill="#60d58b" />
          <Ellipse
            cx={50}
            cy={55}
            rx={19}
            ry={38}
            fill="#9cec91"
            stroke="#36ad70"
          />
          <Path fill="#ff72a3" d="M49 21Q35 1 55 9Q68 -5 70 12Q87 15 69 26Z" />
        </>
      );
    case "peach":
      return (
        <>
          <Path fill="#70c554" d="M49 32Q42 1 82 6Q76 33 49 32Z" />
          <Path fill="#ff9687" d="M50 29C1 2 -16 79 50 94C116 79 99 2 50 29Z" />
          <Path d="M50 29Q59 33 60 41" stroke="#d45061" fill="none" />
        </>
      );
    case "bee":
    case "ladybug":
    case "butterfly": {
      const bee = id === "bee",
        bug = id === "ladybug";
      return (
        <>
          {!bug && (
            <Path
              fill={bee ? "#bbf5ff" : "#bc89ff"}
              d="M50 48C-7 -26 -6 51 15 56C-8 84 22 99 50 70C78 99 108 84 85 56C106 51 107 -26 50 48Z"
            />
          )}
          <Path d="M42 35Q42 17 28 12M58 35Q58 17 72 12" fill="none" />
          {[27, 73].map((x) => (
            <Circle key={x} cx={x} cy={11} r={4} fill={ink} />
          ))}
          <Ellipse
            cx={50}
            cy={60}
            rx={bug ? 43 : 32}
            ry={34}
            fill={bug ? "#f84952" : bee ? "#ffae19" : "#9260df"}
          />
          {bug ? (
            <G fill={ink}>
              <Circle cx={17} cy={50} r={4} />
              <Circle cx={83} cy={50} r={4} />
              <Circle cx={27} cy={82} r={4} />
              <Circle cx={73} cy={82} r={4} />
            </G>
          ) : (
            <Path
              d="M27 82Q50 94 73 82"
              stroke={ink}
              strokeWidth={6}
              fill="none"
            />
          )}
          <Ellipse
            cx={50}
            cy={54}
            rx={28}
            ry={26}
            fill={bee ? "#ffde53" : bug ? "#ffe2b4" : "#f5caff"}
          />
        </>
      );
    }
    case "owl":
      return (
        <>
          <Path
            fill="#9075ca"
            d="M10 12L32 24Q50 17 68 24L90 12L87 43C111 111 -11 111 13 43Z"
          />
          <Path
            fill="#f8eaff"
            d="M50 41C18 10 -4 76 50 83C104 76 82 10 50 41Z"
          />
        </>
      );
    case "chick":
      return (
        <Path
          fill="#ffdf52"
          d="M44 24Q21 7 49 12Q67 -4 59 24C105 32 109 93 50 93S-5 32 44 24Z"
        />
      );
    default:
      return <AnimalBody id={id} />;
  }
}
export type Mood =
  | "smile"
  | "happy"
  | "excited"
  | "laugh"
  | "love"
  | "star"
  | "wink"
  | "blink"
  | "sleepy"
  | "sleep"
  | "yawn"
  | "curious"
  | "left"
  | "right"
  | "up"
  | "down"
  | "think"
  | "surprised"
  | "cry"
  | "sad"
  | "worried"
  | "proud"
  | "determined"
  | "dizzy"
  | "silly"
  | "kiss"
  | "shy"
  | "cool"
  | "relieved"
  | "angry";

const eyePos: Record<CompanionId, [spacing: number, eyeY: number]> = {
  pip: [15, 52],
  mushroom: [14, 59],
  acorn: [13, 58],
  cactus: [14, 50],
  peach: [17, 55],
  bunny: [15, 51],
  fox: [18, 50],
  cat: [16, 52],
  panda: [16, 53],
  bear: [17, 50],
  frog: [17, 42],
  axolotl: [21, 52],
  duck: [18, 49],
  turtle: [14, 52],
  otter: [18, 50],
  bee: [13, 51],
  ladybug: [12, 52],
  butterfly: [13, 50],
  owl: [16, 51],
  chick: [16, 52],
};

const hatOffsetY: Partial<Record<CompanionId, number>> = {
  mushroom: -8,
  acorn: -4,
  cactus: -3,
  frog: -2,
  owl: -3,
  turtle: -4,
  bee: 3,
  ladybug: 4,
  butterfly: 3,
};

function MarketAccessoryBack({ accessory }: { accessory?: string }) {
  if (accessory !== "cape") return null;
  return (
    <G stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
      <Path
        d="M22 50Q8 70 10 92Q26 86 38 93Q50 86 62 93Q74 86 90 92Q92 70 78 50Z"
        fill="#c996f7"
      />
      <Path
        d="M25 56Q16 74 17 88Q30 83 39 89M75 56Q84 74 83 88Q70 83 61 89"
        fill="none"
        stroke="#9c64d8"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </G>
  );
}

function MarketAccessoryFront({
  id,
  accessory,
}: {
  id: CompanionId;
  accessory?: string;
}) {
  switch (accessory) {
    case "leaf_hat":
      return (
        <G
          transform={`translate(0 ${hatOffsetY[id] ?? 0})`}
          stroke={ink}
          strokeWidth={2.6}
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <Path
            d="M24 25C26 9 41 6 50 7C59 6 74 9 76 25Q50 31 24 25Z"
            fill="#62c65e"
          />
          <Path
            d="M31 23C33 13 42 11 50 11C58 11 66 13 69 22Q50 26 31 23Z"
            fill="#97e576"
            stroke="none"
          />
          <Path
            d="M50 8Q48 17 50 26"
            stroke="#287746"
            strokeWidth={2}
            fill="none"
          />
          <Path
            d="M50 8Q52 1 59 3"
            fill="none"
            stroke="#287746"
            strokeWidth={2.8}
          />
          <Circle
            cx={63}
            cy={15}
            r={3.5}
            fill="#d8ff9e"
            stroke="#287746"
            strokeWidth={1.6}
          />
          <Circle
            cx={68}
            cy={18}
            r={3}
            fill="#b5f47d"
            stroke="#287746"
            strokeWidth={1.6}
          />
        </G>
      );
    case "scarf":
      return (
        <G
          stroke={ink}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <Path d="M61 82L71 96L79 92L70 79Z" fill="#f27a63" />
          <Path
            d="M65 89L73 86"
            stroke="#ffd4be"
            strokeWidth={2}
            fill="none"
          />
          <Path
            d="M19 76Q50 88 81 76Q83 84 77 88Q50 97 23 88Q17 84 19 76Z"
            fill="#ff967d"
          />
          <Path
            d="M28 83Q50 91 72 83"
            stroke="#ffd4be"
            strokeWidth={2.2}
            fill="none"
          />
          <Ellipse cx={64} cy={83} rx={6.5} ry={5} fill="#ff7f66" />
        </G>
      );
    case "glasses": {
      const [spacing, eyeY] = eyePos[id];
      const r = Math.min(10.5, Math.max(8, spacing * 0.58));
      const lx = 50 - spacing;
      const rx = 50 + spacing;
      return (
        <G
          stroke="#2b4c65"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Circle cx={lx} cy={eyeY} r={r} fill="#d8f4ff" fillOpacity={0.38} />
          <Circle cx={rx} cy={eyeY} r={r} fill="#d8f4ff" fillOpacity={0.38} />
          <Path
            d={`M${lx + r} ${eyeY}Q50 ${eyeY - 3} ${rx - r} ${eyeY}`}
            fill="none"
          />
          <Path
            d={`M${lx - r} ${eyeY - 1}L${Math.max(8, lx - r - 6)} ${eyeY - 3}M${rx + r} ${eyeY - 1}L${Math.min(92, rx + r + 6)} ${eyeY - 3}`}
            fill="none"
          />
          <Path
            d={`M${lx - r * 0.45} ${eyeY - r * 0.35}L${lx - r * 0.1} ${eyeY - r * 0.6}M${rx - r * 0.45} ${eyeY - r * 0.35}L${rx - r * 0.1} ${eyeY - r * 0.6}`}
            stroke="white"
            strokeWidth={2}
            fill="none"
          />
        </G>
      );
    }
    case "cape":
      return (
        <G stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
          <Path
            d="M28 77Q50 86 72 77"
            fill="none"
            stroke="#a66ee0"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Path
            d="M28 77Q50 86 72 77"
            fill="none"
            stroke={ink}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Circle cx={50} cy={82} r={5} fill="#ffdf75" />
          <Circle cx={50} cy={82} r={2} fill="#ff849c" stroke="none" />
        </G>
      );
    case "star_halo":
      return (
        <G>
          <Ellipse
            cx={50}
            cy={11}
            rx={25}
            ry={6.5}
            fill="none"
            stroke="#ffe97a"
            strokeWidth={6}
            opacity={0.45}
          />
          <Ellipse
            cx={50}
            cy={11}
            rx={25}
            ry={6.5}
            fill="none"
            stroke="#f7be2d"
            strokeWidth={2.6}
          />
          {[
            [25, 11, 0.85],
            [50, 4, 1.05],
            [75, 11, 0.85],
          ].map(([x, y, s], i) => (
            <Path
              key={i}
              transform={`translate(${x} ${y}) scale(${s})`}
              d="M0 -5Q1 -1 5 0Q1 1 0 5Q-1 1 -5 0Q-1 -1 0 -5Z"
              fill="#fff9d6"
              stroke="#c78b1b"
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          ))}
        </G>
      );
    default:
      return null;
  }
}

export function Companion({
  id: selection,
  size = 38,
  happy = false,
  mood = happy ? "happy" : "smile",
  marketAccessory,
}: {
  id?: CompanionId;
  size?: number;
  happy?: boolean;
  mood?: Mood;
  marketAccessory?: string;
}) {
  const { id } = companionFor(selection);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <MarketAccessoryBack accessory={marketAccessory} />
      <G
        stroke={ink}
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Body id={id} />
      </G>
      <CompanionFace id={id} mood={mood} />
      <MarketAccessoryFront id={id} accessory={marketAccessory} />
    </Svg>
  );
}
