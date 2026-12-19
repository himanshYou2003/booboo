import React from "react";
import { Text, View, Pressable, Switch, StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { Companion } from "../../../components/Companion";
import { companions, companionFor } from "../../../content/companions";
import { t } from "../../../components/theme";
import { s } from "../../../components/controls";
import type { ScreenProps } from "../../../hooks/useGame";

const settings = [
  { key: "sound", title: "Sound", note: "Melodies and move sounds" },
  { key: "vibrate", title: "Vibration", note: "Feedback on each move" },
] as const;

function SettingIcon({ kind }: { kind: (typeof settings)[number]["key"] }) {
  return (
    <Svg
      width={32}
      height={32}
      viewBox="0 0 32 32"
      stroke={t.ink}
      strokeWidth={2}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {kind === "sound" ? (
        <>
          <Path d="M3 11H9L17 5V27L9 21H3Z" fill="#ffd15b" />
          <Path d="M21 11Q26 16 21 21M25 7Q34 16 25 25" />
        </>
      ) : (
        <>
          <Rect x={9} y={4} width={14} height={24} rx={3} fill="#a2dcff" />
          <Path d="M15 24H17M5 11V21M27 11V21M1 14V18M31 14V18" />
        </>
      )}
    </Svg>
  );
}

export function SettingsScreen({
  save,
  set,
}: Pick<ScreenProps, "save" | "set">) {
  const current = companionFor(save.companion);
  return (
    <View style={styles.page}>
      <Text accessibilityRole="header" style={[s.heading, styles.heading]}>
        Settings
      </Text>
      {settings.map(({ key, title, note }, index) => (
        <View key={key} style={[styles.row, index > 0 && styles.divider]}>
          <SettingIcon kind={key} />
          <View style={styles.copy}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.note}>{note}</Text>
          </View>
          <Switch
            accessibilityLabel={title}
            accessibilityHint={note}
            value={save[key]}
            trackColor={{ false: "#99ad96", true: t.forest }}
            thumbColor={save[key] ? t.gold : t.paper}
            ios_backgroundColor="#99ad96"
            onValueChange={(value) =>
              set((prev) => ({ ...prev, [key]: value }))
            }
          />
        </View>
      ))}
      <View style={[styles.row, styles.divider]}>
        <Companion id={current.id} size={60} />
        <View style={styles.copy}>
          <Text style={styles.title}>Show {current.name}</Text>
          <Text style={styles.note}>Your {current.species} companion</Text>
        </View>
        <Switch
          accessibilityLabel={"Show " + current.name}
          accessibilityHint="Show your companion throughout the game"
          value={save.pip}
          trackColor={{ false: "#99ad96", true: t.forest }}
          thumbColor={save.pip ? t.gold : t.paper}
          ios_backgroundColor="#99ad96"
          onValueChange={(pip) => set((prev) => ({ ...prev, pip }))}
        />
      </View>
      <Text accessibilityRole="header" style={styles.choose}>
        Choose your companion
      </Text>
      <View style={styles.grid}>
        {companions.map(({ id, name, species }) => {
          const selected = current.id === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={name + ", " + species}
              accessibilityState={{ selected }}
              aria-pressed={selected}
              onPress={() => set((prev) => ({ ...prev, companion: id }))}
              style={({ pressed }) => [
                styles.option,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Companion id={id} size={49} />
              <Text style={[styles.label, selected && styles.active]}>
                {name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 350 },
  heading: { fontFamily: "BloomDisplay", fontSize: 34, marginBottom: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 62,
    paddingVertical: 9,
    paddingHorizontal: 4,
  },
  choose: {
    fontFamily: "BloomDisplay",
    fontSize: 21,
    textAlign: "center",
    color: t.ink,
    marginTop: 8,
    marginBottom: 12,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 9 },
  option: { width: "20%", alignItems: "center", gap: 2 },
  label: {
    fontFamily: t.body,
    color: t.ink,
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: "hidden",
  },
  active: { backgroundColor: t.forest, color: t.paper },
  divider: { borderTopColor: "#32644033", borderTopWidth: 1 },
  copy: { flex: 1, gap: 3 },
  title: { fontFamily: t.body, fontSize: 18, color: t.ink },
  note: { fontFamily: t.body, fontSize: 14, color: t.muted },
});
