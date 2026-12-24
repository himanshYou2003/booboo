import React from "react";
import Svg from "react-native-svg";

export type FlatSvgProps = React.ComponentProps<typeof Svg> & {
  width: number;
  height: number;
  cacheKey: string;
  sprite?: boolean;
};

// The browser renders SVG directly without creating Android/iOS views.
export function FlatSvg({ cacheKey, sprite, ...props }: FlatSvgProps) {
  return <Svg {...props} />;
}
