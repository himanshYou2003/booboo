import React from "react";
import { Pressable } from "react-native";
import { FlatSvg } from "../../../components/FlatSvg";
import {
  Path,
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  G,
  Ellipse,
  Circle,
} from "react-native-svg";
import { palettes } from "../../../components/art";

const tau = 2 * Math.PI;
type Point = [number, number, number];
// Petal contours are cubic Beziers in local space. Roll the corolla,
// tilt its axis toward the camera, then perspective-project each control.
function petal(angle: number, tilt: number, radius: number, rise: number) {
  const ca = Math.cos(angle),
    sa = Math.sin(angle);
  const ct = Math.cos(tilt),
    st = Math.sin(tilt);
  function project([u, v, z]: Point) {
    const x = (u * ca + v * sa) * radius,
      y = (u * sa - v * ca) * radius;
    const height = z * radius + rise;
    const depth = y * st + height * ct;
    const k = 480 / (480 - depth);
    return [(x * k).toFixed(2), ((y * ct - height * st) * k).toFixed(2)].join(
      " ",
    );
  }
  function curve(...points: Point[]) {
    return points.map(project).join(" ");
  }
  const base = project([0, 0, 0]);
  const outline =
    "M" +
    base +
    "C" +
    curve([-0.09, 0.16, 0.05], [-0.59, 0.78, 0.12], [-0.21, 0.96, 0.34]) +
    "Q" +
    curve([-0.11, 1.02, 0.36], [0, 0.94, 0.33]) +
    "Q" +
    curve([0.11, 1.02, 0.36], [0.21, 0.96, 0.34]) +
    "C" +
    curve([0.59, 0.78, 0.12], [0.09, 0.16, 0.05], [0, 0, 0]) +
    "Z";
  const fold =
    "M" +
    base +
    "Q" +
    curve([-0.21, 0.49, 0.19], [0, 0.86, 0.32]) +
    "Q" +
    curve([-0.05, 0.45, 0.24], [0, 0, 0]);
  const rim =
    "M" +
    curve([-0.3, 0.68, 0.23]) +
    "Q" +
    curve([-0.28, 0.97, 0.36], [-0.07, 0.95, 0.35]) +
    "Q" +
    curve([-0.23, 0.88, 0.36], [-0.3, 0.68, 0.23]);
  return { outline, fold, rim, depth: -ca * st };
}

export function Blossom({
  width,
  reduced,
}: {
  width: number;
  reduced: boolean;
}) {
  const [turn, setTurn] = React.useState(0);
  const [color, setColor] = React.useState(4);
  const frame = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function spin() {
    cancelAnimationFrame(frame.current);
    setColor((c) => (c + 3) % 8);
    if (reduced) {
      setTurn(0);
      return;
    }
    const start = performance.now();
    function tick() {
      const t = Math.min(1, (performance.now() - start) / 820);
      setTurn(t);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    tick();
  }
  const id = "b" + React.useId().replace(/[^a-z0-9]/gi, "");
  const [light, mid, dark] = palettes[color];
  const phase = turn * (2 - turn);
  const tilt = 0.68 + 0.45 * Math.sin(phase * tau);
  const fill = (name: string) => "url(#" + id + name + ")";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Spin the flower"
      onPress={spin}
      style={{ width, height: width * 0.76, alignSelf: "center" }}
    >
      <FlatSvg
        cacheKey={turn === 0 || turn === 1 ? "blossom-gold:" + color : ""}
        width={width}
        height={width * 0.76}
        viewBox="-170 -145 340 258"
      >
        <Defs>
          <RadialGradient
            id={id + "petal"}
            cx={0}
            cy={-8}
            r={111}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset={0} stopColor={dark} />
            <Stop offset={0.38} stopColor={mid} />
            <Stop offset={0.62} stopColor={light} />
            <Stop offset={1} stopColor="#fff6dc" />
          </RadialGradient>
          <LinearGradient id={id + "leaf"} x2="15%" y2="100%">
            <Stop offset={0} stopColor="#e2fa74" />
            <Stop offset={0.44} stopColor="#7bc945" />
            <Stop offset={1} stopColor="#147453" />
          </LinearGradient>
          <RadialGradient
            id={id + "gold"}
            cx={-8.4}
            cy={-12.88}
            r={44}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset={0} stopColor="#fff9ac" />
            <Stop offset={0.52} stopColor="#ffce35" />
            <Stop offset={1} stopColor="#ef7a0f" />
          </RadialGradient>
        </Defs>
        {[144, 118].map((r) => (
          <Ellipse
            key={r}
            cy={69}
            rx={r}
            ry={r * 0.22}
            stroke="#fffcd8"
            strokeWidth={2}
            fill="#125c56"
            fillOpacity={0.16}
            opacity={0.75}
          />
        ))}
        <Ellipse cy={59} rx={106} ry={27} fill="#123f35" opacity={0.4} />
        {[-1, 1].map((d) => (
          <G key={d} transform={`scale(${d} 1)`}>
            {[-33, -9, 19].map((a, i) => (
              <G
                key={a}
                transform={`translate(0 46) rotate(${a}) scale(${i === 1 ? 1 : 0.83})`}
              >
                <Path
                  d="M0 0 Q54 -68 139 -36 Q101 42 0 0Z"
                  fill={fill("leaf")}
                  stroke="#206643"
                  strokeWidth={3}
                />
                <Path
                  d="M0 0 Q63 -7 132 -34 Q91 27 0 0"
                  fill="#125e48"
                  opacity={0.46}
                />
                <Path
                  d="M22 -6 Q74 -13 119 -31"
                  fill="none"
                  stroke="#d6f278"
                  strokeWidth={3}
                />
              </G>
            ))}
          </G>
        ))}
        <G transform="translate(0 -3)">
          {[0, 1].map((layer) =>
            Array.from({ length: 8 }, (_, i) => ({
              ...petal(
                ((i + layer * 0.5) * tau) / 8 + phase * Math.PI,
                tilt,
                layer ? 65 : 99,
                layer ? 15 : 0,
              ),
              i,
            }))
              .sort((a, b) => a.depth - b.depth)
              .map(({ outline, fold, rim, i }) => (
                <G key={layer + "-" + i}>
                  <Path
                    d={outline}
                    transform="translate(0 4)"
                    fill={dark}
                    stroke="#732746"
                    strokeWidth={3}
                  />
                  <Path
                    d={outline}
                    fill={fill("petal")}
                    stroke={dark}
                    strokeWidth={1.6}
                  />
                  <Path d={fold} fill="#fff4e6" opacity={0.42} />
                  <Path d={rim} fill="#fffdf0" opacity={0.85} />
                </G>
              )),
          )}
          <G transform={`translate(0 ${-24 * Math.sin(tilt)})`}>
            <Ellipse cy={4} rx={30} ry={23} fill="#ac4722" />
            <Ellipse
              rx={30}
              ry={23}
              fill={fill("gold")}
              stroke="#e99818"
              strokeWidth={2}
            />
            {Array.from({ length: 13 }, (_, i) => (
              <Circle
                key={i}
                cx={23 * Math.cos((i * tau) / 13)}
                cy={16 * Math.sin((i * tau) / 13) - 2}
                r={2.6}
                fill="#fff5a5"
              />
            ))}
            <Ellipse cx={-7} cy={-9} rx={8} ry={4} fill="#fff" opacity={0.75} />
          </G>
        </G>
        {[
          [121, -53, 1],
          [-124, -31, 0.8],
          [-94, -95, 0.5],
          [102, 9, 0.45],
          [150, 38, 0.5],
        ].map(([x, y, k]) => (
          <Path
            key={x}
            transform={`translate(${x} ${y}) scale(${k})`}
            fill="#fff8a6"
            stroke="#fff"
            strokeWidth={2}
            d="M0 -15 Q1 -1 11 0 Q1 2 0 15 Q-1 1 -11 0 Q-1 -1 0 -15"
          />
        ))}
      </FlatSvg>
    </Pressable>
  );
}
