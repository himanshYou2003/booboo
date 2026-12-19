import React from "react";
import { Svg, G, Path } from "react-native-svg";
import { x, y } from "../../../engine/puzzle";

export function Grass({
  size,
  legal,
  focused,
}: {
  size: number;
  legal: boolean;
  focused: boolean;
}) {
  const width = size * (focused ? 0.46 : legal ? 0.36 : 0.25);
  if (!legal)
    return (
      <Svg width={width} height={width} viewBox="0 0 32 32">
        <Path
          fill="#86b855"
          d="M12 24Q10 16 1 12Q10 12 14 18Q11 8 17 3Q16 13 18 19Q22 11 31 10Q22 16 21 24Z"
        />
        <Path
          fill="#b0d964"
          d="M9 24L5 18Q14 20 15 25L20 15L19 23L27 18L23 25Z"
        />
      </Svg>
    );
  const dark = focused ? "#a4510c" : "#126249";
  return (
    <Svg width={width} height={width} viewBox="0 0 40 40">
      <Path
        d="M20 34Q21 20 17 15"
        fill="none"
        stroke={dark}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Path
        d="M19 27Q2 28 2 11Q18 10 19 27ZM20 20Q20 4 38 3Q38 21 20 20Z"
        fill={focused ? "#ffbb21" : "#35aa59"}
        stroke={dark}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <Path
        d="M17 24Q12 14 5 14Q10 20 17 24M23 17Q24 8 35 6Q30 12 23 17"
        fill={focused ? "#fff7b0" : "#c4f36b"}
      />
    </Svg>
  );
}

export function Meadow({
  size,
  hint,
  focus,
  group,
}: {
  size: number;
  hint: number;
  focus: number;
  group: number[];
}) {
  const row = -10 - hint;
  return (
    <Svg width={size} height={size} viewBox="0 0 500 500">
      {row >= 0 && (
        <Path
          d={`M3 ${row * 100 + 39}l10 11 -10 11 M497 ${row * 100 + 39}l-10 11 10 11`}
          fill="none"
          stroke="#af5913"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <G x={100 * x(focus) + 50} y={100 * y(focus) + 50}>
        {group.map((c) => {
          const dx = x(c) - x(focus),
            dy = y(c) - y(focus);
          return (
            <G key={c} rotation={(Math.atan2(dy, dx) * 180) / Math.PI}>
              <Path
                d={`M37 0 H${Math.hypot(dx, dy) * 100 - 34}`}
                stroke="#25695a"
                strokeWidth={3}
                strokeDasharray="5 5"
              />
              <Path d="M25 0L40 -8 37 0 40 8Z" fill="#135e58" />
            </G>
          );
        })}
      </G>
    </Svg>
  );
}

export function PairArrow({ size }: { size: number }) {
  return (
    <Svg
      width={size * 0.36}
      height={size * 0.36}
      viewBox="0 0 36 36"
      style={{ position: "absolute", top: -size * 0.09 }}
    >
      <Path
        d="M12 2H24V15H34L18 34 2 15H12Z"
        fill="#b83c24"
        stroke="#fffbd8"
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
