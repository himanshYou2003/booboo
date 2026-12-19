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
          color="#685316"
          opacity={0.34}
          strokeWidth={stroke + 9}
          transform={[{ translateX: 2 }, { translateY: 5 }]}
        />
        <Path
          path={d}
          color="#ae702d"
          strokeWidth={stroke + 5}
          transform={[{ translateY: 3 }]}
        />
        <Path path={d} color="#fff2ba" strokeWidth={stroke + 4} />
        <Path path={d} color="#edb970" strokeWidth={stroke} />
        <Path path={d} color="#ffd995" strokeWidth={stroke - 5} />
        <Path path={d} color="#fff8ce" strokeWidth={4} strokeCap="round">
          <DashPathEffect intervals={[4, 12]} />
        </Path>
      </Group>
    </Canvas>
  );
}
