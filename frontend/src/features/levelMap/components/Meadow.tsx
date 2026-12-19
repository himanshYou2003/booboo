import React from "react";
import Svg, { G, Path } from "react-native-svg";

// Batch the illustration by pigment so individual petals never mount as views.
function drawMeadow(seed: number) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const layers = new Map<string, string>();
  function paint(color: string, d: string) {
    layers.set(color, (layers.get(color) ?? "") + d);
  }
  function point(x: number, y: number) {
    return Math.round(x) + " " + Math.round(y);
  }
  function dot(color: string, x: number, y: number, r: number) {
    paint(
      color,
      "M" +
        point(x - r, y) +
        `a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
    );
  }
  function leaf(
    color: string,
    x: number,
    y: number,
    a: number,
    length: number,
  ) {
    const dx = Math.sin(a) * length,
      dy = -Math.cos(a) * length;
    paint(
      color,
      "M" +
        point(x, y) +
        "Q" +
        point(x + dx * 0.4 + dy * 0.44, y + dy * 0.4 - dx * 0.44) +
        " " +
        point(x + dx, y + dy) +
        "Q" +
        point(x + dx * 0.48 - dy * 0.4, y + dy * 0.48 + dx * 0.4) +
        " " +
        point(x, y) +
        "Z",
    );
  }
  for (let i = 0; i < 96; i++) {
    const x = random() * 400,
      y = random() * 900;
    if (i % 3) {
      leaf("#a0cf76", x, y, -0.5, 7);
      leaf("#a0cf76", x + 1, y, 0.5, 10);
    } else dot("#e7f6ac", x, y, 2);
  }
  const beds = Array.from({ length: 22 }, (_, i) => {
    const y = Math.floor(i / 2) * 86 + 18 + random() * 26;
    // Wider planting beds on the outside of each bend.
    const reach = 32 + 33 * Math.sin(y / 69 - 1) * (i % 2 ? 1 : -1);
    const x = i % 2 ? 400 - reach : reach;
    dot("#94cd70", x, y, 62);
    dot("#62b572", x + (i % 2 ? 18 : -18), y + 6, 52);
    return { x, y };
  });
  for (const { x, y } of beds) {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + random() * 0.28;
      leaf(
        ["#308663", "#419e67", "#87d66f", "#b3e879"][i % 4],
        x,
        y,
        a,
        32 + random() * 44,
      );
    }
    for (let i = 0; i < 3; i++) {
      const cx = x + random() * 68 - 34,
        cy = y + random() * 64 - 32;
      const r = i === 0 ? 7 : 3;
      const color = ["#fffce1", "#ff836d", "#ffdf65"][Math.floor(random() * 3)];
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        dot(color, cx + Math.sin(a) * r, cy + Math.cos(a) * r, r);
      }
      dot(color === "#ffdf65" ? "#bf632e" : "#f9b534", cx, cy, i === 0 ? 5 : 2);
    }
  }
  return Array.from(layers, ([fill, d]) => (
    <Path key={fill} fill={fill} d={d} />
  ));
}

// Bounded templates stay independent of the length of the Endless trail.
const meadows = [31, 72, 104].map(drawMeadow);
export const Meadow = React.memo(function Meadow({
  width,
  height,
  section,
}: {
  width: number;
  height: number;
  section: number;
}) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 400 900"
      preserveAspectRatio="none"
    >
      <G transform={section % 2 ? "translate(400 0) scale(-1 1)" : undefined}>
        <Path
          fill="#d6ee96"
          d="M115 0C60 106 296 210 155 332S50 545 190 650S324 820 130 900H304C420 757 268 662 197 564S364 385 314 243S146 106 285 0Z"
        />
        {meadows[section % meadows.length]}
      </G>
    </Svg>
  );
});
