import React from "react";
import Svg, { Path } from "react-native-svg";

export function ActionArt({ icon }: { icon: "hint" | "undo" | "restart" }) {
  const d =
    icon === "undo"
      ? "M19 5L4 18L19 30V23Q34 21 37 37Q44 11 19 13Z"
      : icon === "restart"
        ? "M32 11A17 17 0 1 0 38 28L30 26A9 9 0 1 1 26 17L20 22L38 23L37 5Z"
        : "M16 32C16 26 10 25 10 17A12 12 0 0 1 34 17C34 25 28 26 28 32Z";
  return (
    <Svg width={42} height={42} viewBox="0 0 44 44">
      <Path
        d={d}
        transform="translate(0 2)"
        fill="#17523c"
        stroke="#17523c"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d={d}
        fill={icon === "hint" ? "#ffcf3c" : "#faffde"}
        stroke="#174e3a"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {icon === "hint" && (
        <>
          <Path
            d="M16 36H28M19 40H25"
            stroke="#17523c"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
          <Path
            d="M15 17Q15 11 21 10"
            fill="none"
            stroke="#fffbd6"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Path
            d="M1 17H5M5 4L8 7M39 4L36 7M39 17H43"
            stroke="#ce7b16"
            strokeWidth={2.3}
            strokeLinecap="round"
          />
        </>
      )}
    </Svg>
  );
}
