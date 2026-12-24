import React from "react";
import Svg, { Circle, G, Path } from "react-native-svg";
import { Butterfly, Flower } from "../../components/art";

// Flower guardians wear the same bloom that they leave in the garden.
export function Guardian({
  level,
  seed,
  size = 40,
}: {
  level: number;
  seed: number;
  size?: number;
}) {
  if (level === 25) return <Butterfly seed={2} size={size} />;
  if (![100, 150, 250, 500, 750].includes(level))
    return <Flower seed={seed} layer size={size} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <G
        stroke="#21443e"
        strokeWidth={1.7}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {level === 100 && (
          <>
            <Path d="M19 42Q26 31 17 21H30Q22 32 31 42Z" fill="#bc804d" />
            <Path
              fill="#6cb26e"
              d="M5 33Q3 6 23 6Q44 5 43 33L37 26L34 34L28 20L23 31L18 20L12 33L10 26Z"
            />
            <Path
              stroke="#d3ef90"
              d="M10 20Q12 13 18 12M22 22L23 13M31 12Q35 15 37 21"
            />
          </>
        )}
        {level === 150 && (
          <>
            {[1, -1].map((side) => (
              <G
                key={side}
                transform={
                  side === 1 ? "translate(0 0)" : "translate(48 0) scale(-1 1)"
                }
              >
                <Path
                  d="M19 21Q11 13 15 5M13 12L7 8M14 15L18 11"
                  stroke="#774027"
                  fill="none"
                  strokeWidth={2.6}
                />
                <Path d="M17 26Q6 27 4 18Q14 17 17 26" fill="#d88048" />
              </G>
            ))}
            <Path
              d="M24 17C39 17 38 34 28 41Q24 44 20 41C10 34 9 17 24 17Z"
              fill="#e1995b"
            />
            <Path d="M24 20L27 24L24 29L21 24Z" fill="#ffe67f" />
            <Path d="M19 31V32M29 31V32M23 38H25" strokeWidth={3} />
          </>
        )}
        {level === 250 && (
          <>
            <Path
              d="M32 6A19 19 0 1 0 43 29A16 16 0 0 1 32 6Z"
              fill="#fff1b1"
            />
            <Path
              d="M33 10L35 17L41 19L35 21L33 28L31 21L25 19L31 17Z"
              fill="#ffbc39"
            />
          </>
        )}
        {level === 500 && (
          <>
            <Path
              d="M21 23L22 14L31 10L28 16L34 18L27 21L26 25Q38 19 44 7Q44 28 34 28L39 30L28 33L31 43L24 37L17 43L20 33L9 30L14 28Q4 28 4 7Q11 19 21 23Z"
              fill="#7ab7e8"
            />
            <Path
              d="M10 19L24 29L38 19M24 29V35"
              stroke="#f8faff"
              fill="none"
            />
          </>
        )}
        {level === 750 && (
          <>
            <Path
              d="M24 4Q22 14 34 17Q48 23 33 41L26 37L18 43L14 36L6 33Q5 15 24 4Z"
              fill="#83e2d0"
            />
            <Path d="M17 23V25M29 23V25" strokeWidth={3} />
            <Path d="M20 29Q23 32 26 29" fill="none" />
          </>
        )}
      </G>
    </Svg>
  );
}

// The pond fills, the hills turn green and the stars come out as stages clear.
export function Clearing({ stage, tint }: { stage: number; tint: string }) {
  return (
    <Svg
      width="100%"
      height={48}
      viewBox="0 0 300 48"
      accessibilityLabel={
        [
          "Dry valley",
          "Pond restored",
          "Hills restored",
          "Star garden restored",
        ][stage]
      }
    >
      <Path
        fill={["#f2dab1", "#b9e8fc", "#8bd6fa", "#414b82"][stage]}
        d="M0 48V17Q0 0 17 0H283Q300 0 300 17V48Z"
      />
      <Circle
        cx={52 + stage * 47}
        cy={21 - stage * 3}
        r={9}
        fill={stage === 3 ? "#fffafa" : "#fff193"}
      />
      <Path
        d="M0 24Q52 2 112 30T225 24Q275 5 300 17V48H0Z"
        fill={stage >= 2 ? "#589467" : "#cd9e73"}
      />
      <Path
        d="M0 35Q67 19 129 35T300 27V48H0Z"
        fill={stage >= 2 ? "#a2d76d" : "#e7b07e"}
      />
      {stage > 0 && <Path d="M81 48Q83 37 154 36T243 48Z" fill="#80dcee" />}
      {stage >= 2 &&
        [20, 49, 73, 241, 282].map((x) => (
          <G key={x}>
            <Path d={`M${x} 40v-8`} stroke="#217349" strokeWidth={2} />
            <Circle cx={x} cy={32} r={4} fill={tint} />
            <Circle cx={x} cy={32} r={2} fill="#f5ac16" />
          </G>
        ))}
      {stage === 3 &&
        [29, 61, 94, 122, 158, 233, 258, 278].map((x, i) => (
          <Path
            key={x}
            fill="#fffbb5"
            d={`M${x} ${i % 2 ? 5 : 13}l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z`}
          />
        ))}
    </Svg>
  );
}
