import React from "react";
import { Text } from "react-native";
import { Btn } from "../../../components/controls";

import { Heading, Tile, ui } from "../../../components/layout";

import type { ScreenProps } from "../../../hooks/useGame";
export function SettingsScreen({
  save,
  set,
  go,
}: Pick<ScreenProps, "save" | "set" | "go">) {
  return (
    <>
      <Heading title="Settings" label="Game preferences" />
      {(["sound", "vibrate", "pip"] as const).map((key, i) => (
        <Btn
          key={key}
          style={ui.full}
          title={
            ["Sound", "Vibration", "Show Pip"][i] +
            (save[key] ? " · On" : " · Off")
          }
          active={save[key]}
          action={() => set({ ...save, [key]: !save[key] })}
        />
      ))}
      <Text style={ui.small}>
        Motion follows your device’s accessibility setting.
      </Text>
      <Tile title="Game backup" icon="share" action={() => go("backup")} />
      <Tile title="Field notes" icon="help" action={() => go("help")} />
    </>
  );
}
