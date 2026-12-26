import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "./art";
import { Logo } from "./Logo";
import { t } from "./theme";
import { s } from "./controls";

export const TOP_BAR_HEIGHT = 56;

type Props = {
  width: number;
  night: boolean;
  back: () => void;
  home: () => void;
  help: () => void;
};

export function TopBar({ width, back, home, help, night }: Props) {
  const color = night ? t.paper : "#254d3c";
  const pillStyle = night ? styles.pillNight : styles.pillDay;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      <View testID="top-bar" style={[styles.row, { width }]}>
        <View style={styles.side}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            style={({ pressed }) => [
              styles.backPill,
              pillStyle,
              pressed && styles.pressed,
            ]}
          >
            <Icon icon="back" size={16} color={color} />
            <Text style={[s.text, { fontSize: 13.5, color }]}>Back</Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          onPress={home}
          style={({ pressed }) => [styles.logoBtn, pressed && { opacity: 0.72 }]}
        >
          <Logo width={Math.min(width * 0.34, 130)} />
        </Pressable>
        <View style={[styles.side, styles.sideRight]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Field notes"
            onPress={help}
            style={({ pressed }) => [
              styles.circlePill,
              pillStyle,
              pressed && styles.pressed,
            ]}
          >
            <Icon icon="help" size={18} color={color} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingTop: 2 },
  row: {
    maxWidth: "100%",
    minHeight: TOP_BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  side: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  sideRight: {
    justifyContent: "flex-end",
  },
  logoBtn: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.6,
  },
  circlePill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.6,
    alignItems: "center",
    justifyContent: "center",
  },
  pillDay: {
    backgroundColor: "#fffdf4",
    borderColor: "#744724",
    boxShadow: "0 3px 0 #563218, inset 0 2px 0 #ffffff, inset 0 -2px 0 #f3dfad",
  },
  pillNight: {
    backgroundColor: "#142f3ecc",
    borderColor: "#8ecbb655",
    boxShadow: "0 3px 0 #091722",
  },
  pressed: {
    transform: [{ translateY: 2 }],
    opacity: 0.88,
  },
});
