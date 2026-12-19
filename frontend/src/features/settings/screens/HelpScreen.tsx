import React from "react";
import { Text } from "react-native";
import { Challenge } from "../../collection/screens/Collection";
import { s } from "../../../components/controls";
import { Pip } from "../../../components/art";
import { Heading, Tile, ui } from "../../../components/layout";

import type { ScreenProps } from "../../../hooks/useGame";
export function HelpScreen({ save, go }: Pick<ScreenProps, "save" | "go">) {
  const p = save.current;
  return (
    <>
      <Pip />
      <Heading title="Pip’s field notes" label="How to play" />
      <Text style={s.text}>
        Tap an empty dot halfway between two flowers. Every opposite pair joins
        at once, even across other flowers. Leave just one.
      </Text>
      <Text style={ui.small}>
        Hold and slide to preview. Release outside to cancel. Columns run A–E
        and rows 1–5. Ask for a hint three times for a row, a pair and a dot.
      </Text>
      <Text style={ui.small}>
        Each Classic win plants a flower. Tap its petals in your garden to hear
        your solution.
      </Text>
      <Challenge p={p} />
      <Tile title="Settings" icon="sound" action={() => go("settings")} />
      <Tile title="Game backup" icon="share" action={() => go("backup")} />
    </>
  );
}
