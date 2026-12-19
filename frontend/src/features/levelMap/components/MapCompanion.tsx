import React from "react";
import { View } from "react-native";
import {
  MapInvitation,
  RoamingCompanion,
} from "../../../components/RoamingCompanion";
import type { Save } from "../../../progress/game";

export function MapCompanion({
  save,
  reduced,
  width = 76,
  height = 52,
  caption = false,
}: {
  save: Save;
  reduced: boolean;
  width?: number;
  height?: number;
  caption?: boolean;
}) {
  return (
    <View pointerEvents="box-none" style={{ width, alignItems: "center" }}>
      <View
        pointerEvents="box-none"
        style={{ width, height: caption ? 44 : height }}
      >
        <RoamingCompanion id={save.companion} size={34} reduced={reduced} />
      </View>
      {caption && (
        <View pointerEvents="none" style={{ height: 17 }}>
          <MapInvitation caption />
        </View>
      )}
    </View>
  );
}
