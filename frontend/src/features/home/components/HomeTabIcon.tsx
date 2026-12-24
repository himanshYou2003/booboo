import { Flower } from "../../../components/art";
import { TrailMap } from "../screens/HomeArt";
import React from "react";
import Svg, { G, Path, Rect } from "react-native-svg";

const shine = "#fff9d7";

function illustration(icon: string) {
  switch (icon) {
    case "community":
      return (
        <>
          <Path d="M2 23Q2 13 10 13Q18 13 18 23V25H2Z" fill="#79cfbb" />
          <Path d="M12 25Q12 15 21 15Q28 15 28 25Z" fill="#ffc964" />
          <Path d="M4 9a6 6 0 1 0 12 0 6 6 0 1 0 -12 0" fill="#ffcf93" />
          <Path d="M16 11a5 5 0 1 0 10 0 5 5 0 1 0 -10 0" fill="#ffa396" />
        </>
      );
    case "home":
      return (
        <>
          <Path
            fill="#ffdd8c"
            d="M5 13L15 5L25 13V24Q25 27 22 27H8Q5 27 5 24Z"
          />
          <Path
            fill="#edac68"
            stroke="none"
            d="M6 14L15 7L24 14V18L15 11L6 18Z"
          />
          <Path
            fill="#ff8274"
            d="M2 12L12.5 3.5Q15 1.5 17.5 3.5L28 12Q29.5 14 27 15.5Q26 16 24 14.5L15 7.5L6 14.5Q4 16 2.5 15Q1 14 2 12Z"
          />
          <Path stroke={shine} d="M6 11L13 5.5" />
          <Path fill="#62bc9b" d="M11 27V20C11 14 19 14 19 20V27Z" />
          <Path stroke={shine} d="M16.5 22V23" />
        </>
      );
    case "grid":
      return ["#ff8978", "#ffcf55", "#86cf87", "#83cce2"].map((fill, i) => (
        <G key={fill} x={i % 2 ? 16.5 : 3} y={i < 2 ? 3 : 16.5}>
          <Rect width={10.5} height={10.5} rx={3.2} fill={fill} />
          <Path stroke={shine} d="M2.6 4Q2.6 2.6 4 2.6H5.6" />
        </G>
      ));
    case "cup":
      return (
        <>
          <Path
            fill="none"
            strokeWidth={4.6}
            d="M9 8H3Q3 16 11 16M21 8H27Q27 16 19 16"
          />
          <Path
            fill="none"
            stroke="#ffc14b"
            strokeWidth={1.5}
            d="M9 8H3Q3 16 11 16M21 8H27Q27 16 19 16"
          />
          <Path fill="#ffaf40" d="M13 18H17L18 24H12Z" />
          <Rect x={8} y={23} width={14} height={4} rx={1.5} fill="#ff9361" />
          <Path fill="#ffcf48" d="M6 4H24C24 15 21 20 15 20S6 15 6 4Z" />
          <Path stroke={shine} d="M9 6.5H18" />
          <Path
            fill={shine}
            stroke="#d98725"
            strokeWidth={1}
            d="M15 8L16.5 10.5L19.5 11L17.3 13.3L17.8 16.2L15 14.9L12.2 16.2L12.7 13.3L10.5 11L13.5 10.5Z"
          />
        </>
      );
    case "user":
      return (
        <>
          <Path
            fill="#71c9b4"
            d="M4 24C5 13 25 13 26 24Q26 27 22 27H8Q4 27 4 24Z"
          />
          <Path stroke={shine} fill="none" d="M7.5 23Q8 21 10 20" />
          <Path fill="#ffcd97" d="M8 10C8 1 22 1 22 10C22 20 8 20 8 10Z" />
          <Path
            fill="#ffb657"
            d="M7 9C7 0 23 0 23 9H26Q27 12 22 11H6Q3 11 4 9Z"
          />
          <Path stroke={shine} d="M10 7Q11 5 13 5" />
          <Path strokeWidth={1.5} d="M13 13.5V14M17 13.5V14" />
        </>
      );
    default:
      return null;
  }
}

export function HomeTabIcon({ icon }: { icon: string }) {
  if (icon === "flower") return <Flower seed={4} size={30} layer />;
  if (icon === "map") return <TrailMap />;
  const art = illustration(icon);
  if (!art) return null;
  return (
    <Svg width={30} height={30} viewBox="0 0 30 30">
      <G
        stroke="#20483b"
        strokeWidth={1.9}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {art}
      </G>
    </Svg>
  );
}
