import React from "react";
import { Circle, Ellipse, G, Path } from "react-native-svg";
import type { CompanionId } from "../content/companions";
import type { Mood } from "./Companion";

const ink = "#142e32";
const line = {
  stroke: ink,
  strokeWidth: 3.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  fill: "none",
} as const;
type Props = { id: CompanionId; mood: Mood };

// Landmarks in the body's 100-unit viewBox. The duck already has a bill.
const faces: Record<
  CompanionId,
  [
    spacing: number,
    eyeY: number,
    radius: number,
    mouthY: number,
    smileWidth: number,
  ]
> = {
  pip: [15, 52, 6.5, 64, 8],
  mushroom: [14, 59, 5.5, 70, 7],
  acorn: [13, 58, 5, 69, 6],
  cactus: [14, 50, 5.5, 62, 7],
  peach: [17, 55, 6, 66, 6],
  bunny: [15, 51, 6, 68, 7],
  fox: [18, 50, 5.5, 67, 9],
  cat: [16, 52, 6.5, 68, 9],
  panda: [16, 53, 6, 68, 6],
  bear: [17, 50, 5, 68, 8],
  frog: [17, 42, 7, 61, 14],
  axolotl: [21, 52, 5, 59, 10],
  duck: [18, 49, 5.5, 65, 10],
  turtle: [14, 52, 5, 65, 10],
  otter: [18, 50, 5, 68, 8],
  bee: [13, 51, 5.5, 62, 7],
  ladybug: [12, 52, 5, 63, 5],
  butterfly: [13, 50, 6, 62, 6],
  owl: [16, 51, 8, 65, 6],
  chick: [16, 52, 6, 65, 7],
};

const gaze: Partial<Record<Mood, [number, number]>> = {
  left: [-3, 0],
  right: [3, 0],
  up: [0, -3],
  down: [0, 3],
  think: [3, -2],
  shy: [-2, 2],
};

function brow(mood: Mood, left: boolean) {
  switch (mood) {
    case "angry":
      return "M-7 -8L6 -3";
    case "determined":
      return "M-6 -10L6 -7";
    case "cry":
    case "sad":
    case "worried":
      return "M-6 -8Q0 -8 5 -12";
    case "curious":
    case "think":
      return left ? "M-6 -11Q0 -16 6 -12" : "M-5 -8L5 -9";
    case "surprised":
    case "excited":
    case "yawn":
      return "M-5 -10Q0 -14 5 -10";
    case "proud":
    case "relieved":
      return "M-5 -6Q0 -3 5 -7";
  }
}

function Eye({ id, mood, left, r }: Props & { left: boolean; r: number }) {
  const lid = {
    ...line,
    strokeWidth: 4,
    stroke: id === "panda" ? "#fffbed" : ink,
  };
  switch (mood) {
    case "love":
      return (
        <Path
          d="M0 8C-18 -4 -6 -12 0 -5C6 -12 18 -4 0 8Z"
          fill="#f22e60"
          stroke="#a61a43"
          strokeWidth={1.5}
        />
      );
    case "star":
      return (
        <Path
          d="M0 -9L3 -3L9 -2L5 2L6 9L0 6L-6 9L-5 2L-9 -2L-3 -3Z"
          fill="#ffec55"
          stroke={ink}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      );
    case "dizzy":
      return <Path {...lid} d="M-5 -5L5 5M-5 5L5 -5" />;
    case "cool":
      return (
        <G>
          <Path fill={ink} d="M-11 -6H11L9 3Q8 8 0 8T-9 3Z" />
          <Path {...line} stroke="white" strokeWidth={2} d="M-6 1L-3 -2" />
        </G>
      );
    case "laugh":
    case "cry":
      return <Path {...lid} d={left ? "M-6 -5L5 0L-6 5" : "M6 -5L-5 0L6 5"} />;
    case "happy":
    case "proud":
      return <Path {...lid} d="M-6 2Q0 -8 6 2" />;
    case "blink":
      return <Path {...lid} d="M-6 0H6" />;
    case "sleep":
    case "yawn":
    case "kiss":
    case "relieved":
      return <Path {...lid} d="M-6 -1Q0 5 6 -1" />;
    case "wink":
    case "silly":
      if (!left) return <Path {...lid} d="M6 -4L-5 1L6 3" />;
      break;
    case "sleepy":
      return <Path fill={lid.stroke} d="M-7 -1H7C7 9 -7 9 -7 -1Z" />;
  }
  const [dx, dy] = gaze[mood] ?? [0, 0];
  const wide =
    mood === "surprised" ||
    mood === "excited" ||
    mood === "worried" ||
    (mood === "curious" && left);
  const white =
    wide || gaze[mood] || id === "owl" || id === "frog" || id === "panda";
  const radius = wide || gaze[mood] ? r * 0.8 : r;
  return (
    <>
      {white && <Circle r={r + (id === "owl" ? 4 : 2.5)} fill="white" />}
      {(id === "butterfly" || id === "peach" || id === "fox") && (
        <Path
          {...line}
          strokeWidth={2.8}
          d={left ? "M-4 -2L-8 -5" : "M4 -2L8 -5"}
        />
      )}
      <G transform={`translate(${dx} ${dy})`}>
        <Ellipse
          rx={radius}
          ry={
            radius *
            (id === "fox" ? 0.86 : id === "bunny" || id === "pip" ? 1.22 : 1.05)
          }
          fill={ink}
        />
        <Circle
          cx={-radius * 0.3}
          cy={-radius * 0.4}
          r={radius * 0.34}
          fill="white"
        />
        {radius >= 6 && <Circle cx={2.5} cy={2.5} r={1.15} fill="#a9e8df" />}
      </G>
    </>
  );
}

function Mouth({ id, mood }: Props) {
  const width = faces[id][4];
  switch (mood) {
    case "surprised":
    case "sleep":
    case "yawn":
    case "curious": {
      const r = mood === "yawn" ? 6 : mood === "surprised" ? 4 : 2.6;
      return <Ellipse cy={2} rx={r} ry={r * 1.2} fill={ink} />;
    }
    case "sad":
    case "angry":
      return <Path {...line} d="M-7 4Q0 -3 7 4" />;
    case "worried":
    case "dizzy":
      return <Path {...line} d="M-8 2Q-5 -2 0 2T8 2" />;
    case "think":
      return <Path {...line} d="M-6 2L1 1" />;
    case "determined":
      return <Path {...line} d="M-7 1H7" />;
    case "kiss":
      return <Path {...line} d="M-3 -3Q6 -2 0 1Q6 4 -3 5" />;
    case "cry":
      return <Path fill={ink} d="M-9 6C-8 -5 8 -5 9 6Z" />;
    case "silly":
      return (
        <G>
          <Path {...line} fill="#ff738e" d="M-5 1H5V6C5 13 -5 13 -5 6Z" />
          <Path {...line} d="M-8 0Q0 3 8 0" />
        </G>
      );
    case "happy":
    case "laugh":
    case "excited":
    case "love":
    case "star":
      return (
        <G
          transform={
            mood === "laugh" || mood === "excited" ? "scale(1.2)" : undefined
          }
        >
          <Path fill={ink} d="M-9 -1Q0 1 9 -1C9 13 -9 13 -9 -1Z" />
          <Path fill="#ff8494" d="M-5 5Q0 1 5 5Q0 10 -5 5Z" />
        </G>
      );
    case "cool":
    case "wink":
    case "proud":
      return <Path {...line} d="M-6 2Q4 6 8 -1" />;
    default:
      if (["cat", "otter", "bunny", "bear"].includes(id))
        return (
          <Path
            {...line}
            strokeWidth={3}
            d={`M-${width} 1Q-${width / 2} 7 0 0Q${width / 2} 7 ${width} 1`}
          />
        );
      return (
        <Path
          {...line}
          d={`M-${width} 0Q0 ${id === "axolotl" ? 5 : 8} ${width} 0`}
        />
      );
  }
}

export function CompanionFace({ id, mood }: Props) {
  const [spacing, y, r, mouthY] = faces[id];
  const blush = mood === "shy" || mood === "love" || mood === "kiss";
  const nose = ["bear", "bunny", "fox", "otter", "cat", "panda"].includes(id);
  const beak = id === "owl" || id === "chick";
  return (
    <>
      {mood === "cool" && (
        <Path {...line} d={`M${50 - spacing} ${y - 3}h${spacing * 2}`} />
      )}
      {[-1, 1].map((side) => {
        const left = side < 0;
        const arch = brow(mood, left);
        const cheekX = 50 + side * (spacing + (id === "duck" ? 8 : 5));
        const cheekY = id === "frog" ? 57 : y + 11;
        return (
          <G key={side}>
            <Ellipse
              cx={cheekX}
              cy={cheekY}
              rx={blush ? 8 : 5.5}
              ry={blush ? 5 : 3.2}
              fill={id === "peach" || id === "axolotl" ? "#ef4664" : "#ff7683"}
              opacity={blush ? 1 : 0.8}
            />
            {blush && (
              <Path
                d={`M${cheekX - 3} ${cheekY + 2}l2 -4m2 4l2 -4`}
                stroke="white"
                strokeWidth={1.6}
              />
            )}
            <G transform={`translate(${50 + side * spacing} ${y})`}>
              <Eye id={id} mood={mood} left={left} r={r} />
              {arch && (
                <Path
                  {...line}
                  d={arch}
                  strokeWidth={3}
                  transform={`scale(${-side} 1)`}
                />
              )}
              {mood === "cry" && (
                <G transform={`translate(${side * 4} 4)`}>
                  <Path
                    d="M0 0C-16 24 16 24 0 0Z"
                    fill="#52cfff"
                    stroke="#217fa8"
                    strokeWidth={2}
                  />
                  <Circle cx={-2} cy={11} r={1.7} fill="white" />
                </G>
              )}
            </G>
          </G>
        );
      })}
      <G transform={`translate(50 ${mouthY})`}>
        {nose && (
          <Path
            transform={mood === "yawn" ? "translate(0 -2)" : undefined}
            fill={id === "bunny" || id === "cat" ? "#d95168" : ink}
            d={
              id === "bear" || id === "otter"
                ? "M-7 -8C-7 -13 7 -13 7 -8Q0 2 -7 -8Z"
                : "M-5 -7Q0 -10 5 -7Q0 2 -5 -7Z"
            }
          />
        )}
        {id === "cat" && (
          <Path
            {...line}
            strokeWidth={2.5}
            d="M-20 0L-33 -2M-20 4L-31 8M20 0L33 -2M20 4L31 8"
          />
        )}
        {beak && (
          <Path
            {...line}
            strokeWidth={2.5}
            fill="#ff9824"
            d={
              id === "owl"
                ? "M-9 -1Q0 -14 9 -1L0 10Z"
                : "M-11 0Q0 -13 11 0Q0 15 -11 0Z"
            }
          />
        )}
        <G
          transform={
            beak
              ? "scale(.66 .58)"
              : id === "duck"
                ? "scale(1 .7)"
                : nose &&
                    (mood === "yawn" || mood === "surprised" || mood === "kiss")
                  ? "translate(0 3)"
                  : undefined
          }
        >
          <Mouth id={id} mood={mood} />
        </G>
      </G>
    </>
  );
}
