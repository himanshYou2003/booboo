import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "./art";
import { Logo } from "./Logo";
import { t } from "./theme";
import { s } from "./controls";

export const TOP_BAR_HEIGHT = 54;

type Props = {
  width: number;
  night: boolean;
  back: () => void;
  home: () => void;
  help: () => void;
};

export function TopBar({ width, back, home, help, night }: Props) {
  const color = night ? t.paper : t.ink;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
      <View testID="top-bar" style={[styles.row, { width }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={back}
          style={({ pressed }) => [
            styles.button,
            styles.back,
            pressed && styles.pressed,
          ]}
        >
          <Icon icon="back" size={18} color={color} />
          <Text style={[s.text, { fontSize: 14, color }]}>Back</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          onPress={home}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Logo width={Math.min(width * 0.35, 135)} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Field notes"
          onPress={help}
          style={({ pressed }) => [
            styles.button,
            styles.help,
            pressed && styles.pressed,
          ]}
        >
          <Icon icon="help" color={color} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  row: {
    maxWidth: "100%",
    minHeight: TOP_BAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  button: {
    minHeight: 46,
    minWidth: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  help: { flex: 1, alignItems: "flex-end" },
  back: { flex: 1, flexDirection: "row", justifyContent: "flex-start" },
  pressed: { opacity: 0.55 },
});
