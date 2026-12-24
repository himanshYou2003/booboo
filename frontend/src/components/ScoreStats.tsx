import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { s } from "./controls";
import { ui } from "./layout";

type Stat = [label: string, value: number | undefined, prefix?: string];

export function ScoreStats({ stats }: { stats: Stat[] }) {
  const { width, fontScale } = useWindowDimensions();
  const entries = stats.map(([label, value, prefix = ""]) => ({
    label,
    text: value == null ? "—" : prefix + value.toLocaleString("en-US"),
  }));
  const stacked =
    width / fontScale < 340 || entries.some(({ text }) => text.length > 6);
  return (
    <View style={[styles.group, !stacked && styles.columns]}>
      {entries.map(({ label, text }, index) => (
        <View
          key={label}
          accessible
          accessibilityLabel={label + " " + text}
          style={[
            stacked ? styles.row : styles.cell,
            index > 0 && (stacked ? styles.top : styles.left),
          ]}
        >
          <Text style={[ui.small, styles.label]}>{label}</Text>
          <Text style={[s.heading, styles.value]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    width: "100%",
    paddingVertical: 8,
    borderColor: "#21644229",
    borderBottomWidth: 1,
  },
  columns: { flexDirection: "row" },
  cell: {
    flex: 1,
    flexDirection: "column-reverse",
    justifyContent: "flex-end",
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    paddingVertical: 5,
    gap: 4,
  },
  top: { borderTopWidth: 1, borderColor: "#21644229" },
  left: { borderLeftWidth: 1, borderColor: "#21644229" },
  label: { fontSize: 13 },
  value: { fontSize: 21, fontVariant: ["tabular-nums"], maxWidth: "100%" },
});
