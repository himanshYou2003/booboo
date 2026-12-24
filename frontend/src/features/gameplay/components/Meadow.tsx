import { FlatSvg } from "../../../components/FlatSvg";
import React from "react";
import { Svg, Path } from "react-native-svg";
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
      <FlatSvg
        sprite
        cacheKey="grass"
        width={width}
        height={width}
        viewBox="0 0 32 32"
      >
        <Path
          fill="#86b855"
          d="M12 24Q10 16 1 12Q10 12 14 18Q11 8 17 3Q16 13 18 19Q22 11 31 10Q22 16 21 24Z"
        />
        <Path
          fill="#b0d964"
          d="M9 24L5 18Q14 20 15 25L20 15L19 23L27 18L23 25Z"
        />
      </FlatSvg>
    );
  const dark = focused ? "#a4510c" : "#126249";
  return (
    <FlatSvg
      sprite
      cacheKey={focused ? "focus" : "sprout"}
      width={width}
      height={width}
      viewBox="0 0 40 40"
    >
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
    </FlatSvg>
  );
}

export const Meadow = React.memo(function Meadow({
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
  if (!group.length && row < 0) return null;
  // Rotate the original local arrow coordinates into board space, so all
  // matching pairs share one dashed stroke and one filled arrowhead path.
  const ox = 100 * x(focus) + 50,
    oy = 100 * y(focus) + 50;
  let lines = "",
    heads = "";
  for (const c of group) {
    const dx = x(c) - x(focus),
      dy = y(c) - y(focus);
    const length = Math.hypot(dx, dy);
    const cos = dx / length,
      sin = dy / length;
    const point = (along: number, across = 0) =>
      `${ox + along * cos - across * sin} ${oy + along * sin + across * cos}`;
    lines += `M${point(37)}L${point(length * 100 - 34)}`;
    heads += `M${point(25)}L${point(40, -8)}L${point(37)}L${point(40, 8)}Z`;
  }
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
      {!!lines && (
        <Path
          d={lines}
          fill="none"
          stroke="#25695a"
          strokeWidth={3}
          strokeDasharray="5 5"
        />
      )}
      {!!heads && <Path d={heads} fill="#135e58" />}
    </Svg>
  );
});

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
