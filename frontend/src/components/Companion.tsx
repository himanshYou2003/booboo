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

export function Companion({
  id: selection,
  size = 38,
  happy = false,
  mood = happy ? "happy" : "smile",
}: {
  id?: CompanionId;
  size?: number;
  happy?: boolean;
  mood?: Mood;
}) {
  const { id } = companionFor(selection);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G
        stroke={ink}
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <Body id={id} />
      </G>
      <CompanionFace id={id} mood={mood} />
    </Svg>
  );
}
