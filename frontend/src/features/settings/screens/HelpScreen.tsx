import { companionFor } from "../../../content/companions";
import React from "react";
import { Text, View, StyleSheet, useWindowDimensions } from "react-native";
import { s } from "../../../components/controls";
import { ui } from "../../../components/layout";
import { t } from "../../../components/theme";
import { ActionArt } from "../../gameplay/components/ActionArt";
import { MergeDemo } from "./MergeDemo";
import type { ScreenProps } from "../../../hooks/useGame";

const tools = [
  ["undo", "Undo", "Take back the last move."],
  [
    "hint",
    "Hint",
    "Tap once for the row, twice for the pair and three times for the sprout.",
  ],
  ["restart", "Restart", "Try the same puzzle from the start."],
] as const;

export function HelpScreen({
  reduced,
  save,
}: Pick<ScreenProps, "reduced" | "save">) {
  const compact = useWindowDimensions().height < 730;
  return (
    <View style={[styles.guide, { gap: compact ? 14 : 24 }]}>
      <View style={{ gap: 5 }}>
        <Text style={ui.over}>
          {save.world?.nickname || companionFor(save.companion).name}’s field notes
        </Text>
        <Text accessibilityRole="header" style={[s.heading, styles.title]}>
          How to play
        </Text>
        <Text style={s.text}>Merge the flowers until only one remains.</Text>
      </View>
      <MergeDemo reduced={reduced} />
      <Text style={[s.text, styles.rule]}>
        Tap halfway between two flowers. All opposite pairs around that spot
        merge at once.
      </Text>
      <View style={[styles.tools, { gap: compact ? 10 : 17 }]}>
        {tools.map(([icon, label, tip]) => (
          <View key={icon} style={styles.row}>
            <ActionArt icon={icon} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.heading, styles.label]}>{label}</Text>
              <Text style={[s.text, styles.tip]}>{tip}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  guide: { width: "100%", maxWidth: 370, alignItems: "center" },
  title: { fontFamily: "BloomDisplay", fontSize: 33 },
  rule: { maxWidth: 328, lineHeight: 22, color: t.forest },
  tools: {
    width: "100%",
    maxWidth: 326,
    borderTopWidth: 1,
    borderTopColor: "#33634035",
    paddingTop: 16,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 16 },
  label: { fontSize: 19, textAlign: "left" },
  tip: { fontSize: 15, lineHeight: 20, textAlign: "left", color: t.muted },
});
