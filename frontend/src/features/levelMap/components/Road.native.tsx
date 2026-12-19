import React from "react";
import {
  Canvas,
  Path,
  DashPathEffect,
  Group,
} from "@shopify/react-native-skia";
import type { RoadProps } from "./Road";
export function Road({ width, height, stroke, d }: RoadProps) {
  return (
    <Canvas style={{ width, height }}>
      <Group style="stroke">
        <Path
          path={d}
          color="#fff8dc"
          strokeWidth={stroke + 5}
          strokeCap="round"
        />
        <Path path={d} color="#ffe39c" strokeWidth={stroke} strokeCap="round" />
        <Path path={d} color="#fff8ce" strokeWidth={4} strokeCap="round">
          <DashPathEffect intervals={[4, 12]} />
        </Path>
      </Group>
    </Canvas>
  );
}
