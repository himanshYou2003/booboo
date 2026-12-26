import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { s } from "./controls";
import { t } from "./theme";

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
    <View style={styles.frame}>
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
            <Text style={styles.label}>{label}</Text>
            <Text style={[s.heading, styles.value]}>{text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#5c3618",
    backgroundColor: "#8c5627",
    padding: 3.5,
    boxShadow: "0 4px 0 #4a2a12, 0 8px 12px #0b332828",
  },
  group: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: "#ffe19a55",
    backgroundColor: "#114f3d",
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  columns: { flexDirection: "row" },
  cell: {
    flex: 1,
    flexDirection: "column-reverse",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 4,
    gap: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    paddingVertical: 6,
    paddingHorizontal: 6,
    gap: 4,
  },
  top: { borderTopWidth: 1, borderColor: "#ffe19a33" },
  left: { borderLeftWidth: 1, borderColor: "#ffe19a33" },
  label: {
    fontFamily: t.body,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#bce8d1",
    textAlign: "center",
  },
  value: {
    fontFamily: "BloomDisplay",
    fontSize: 21,
    color: "#ffe58f",
    fontVariant: ["tabular-nums"],
    maxWidth: "100%",
    textShadowColor: "#041b14",
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
  },
});
