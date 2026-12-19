import React from "react";
import { Text, View, Pressable, StyleSheet } from "react-native";
import { Icon, IconName, Flower } from "./art";
import { s } from "./controls";
import { t } from "./theme";
import type {Screen,Go} from "../navigation/routes";
export type {Screen,Go};
export const ui = StyleSheet.create({
  over: {
    fontFamily: t.body,
    color: t.muted,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    textAlign: "center",
  },
  title: { ...s.heading, fontSize: 32, letterSpacing: -0.6 },
  small: { ...s.text, fontSize: 14, color: t.muted, lineHeight: 20 },
  lead: { ...s.text, fontSize: 17, textAlign: "left" },
  line: { flexDirection: "row", alignItems: "center", gap: 12, width: "100%" },
  tile: {
    width: "100%",
    borderRadius: 20,
    backgroundColor: "#f1f3e8",
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: t.sage,
  },
  input: {
    fontFamily: t.body,
    fontSize: 16,
    color: t.ink,
    paddingHorizontal: 16,
    minHeight: 52,
    borderRadius: 17,
    borderWidth: 1.2,
    borderColor: "#cad8c8",
    width: "100%",
    backgroundColor: "#fffefa",
  },
  full: { width: "100%", minHeight: 54, borderRadius: 19 },
});
export function Heading({ label, title }: { label: string; title: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.over}>{label}</Text>
      <Text style={ui.title}>{title}</Text>
    </View>
  );
}
export function Tile({
  title,
  note,
  icon,
  action,
  color = t.sage,
  art,
}: {
  title: string;
  note?: string;
  icon?: IconName;
  action: () => void;
  color?: string;
  art?: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={action}
      style={({ pressed }) => [ui.tile, { opacity: pressed ? 0.69 : 1 }]}
    >
      <View style={[ui.badge, { backgroundColor: color }]}>
        {art ?? (icon ? <Icon icon={icon} /> : <Flower seed={2} size={38} />)}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={ui.lead}>{title}</Text>
        {note && <Text style={[ui.small, { textAlign: "left" }]}>{note}</Text>}
      </View>
      <Icon icon="next" size={16} />
    </Pressable>
  );
}
export function Dock({
  screen,
  go,
  width,
}: {
  screen: Screen;
  go: Go;
  width: number;
}) {
  const tabs: [Screen, IconName, string][] = [
    ["home", "home", "Home"],
    ["explore", "grid", "Explore"],
    ["garden", "garden", "Garden"],
    ["ranking", "cup", "Top 50"],
    ["profile", "user", "Profile"],
  ];
  return (
    <View
      style={{
        alignSelf: "center",
        width,
        marginBottom: 10,
        padding: 6,
        flexDirection: "row",
        borderRadius: 28,
        backgroundColor: t.paper,
        boxShadow: t.shadow,
      }}
    >
      {tabs.map(([key, icon, title]) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={title}
          onPress={() => go(key)}
          style={{
            borderRadius: 22,
            flex: 1,
            paddingVertical: 8,
            alignItems: "center",
            gap: 3,
            backgroundColor: screen === key ? t.ink : undefined,
          }}
        >
          <Icon
            icon={icon}
            size={21}
            color={screen === key ? t.paper : t.ink}
          />
          <Text
            style={[
              s.text,
              { color: screen === key ? t.paper : t.ink, fontSize: 12 },
            ]}
          >
            {title}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
