import { HomeTabIcon } from "../features/home/components/HomeTabIcon";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Icon, IconName, Flower } from "./art";
import { s } from "./controls";
import { t } from "./theme";
import type { Screen, Go } from "../navigation/routes";
export type { Screen, Go };
export const ui = StyleSheet.create({
  over: {
    fontFamily: t.body,
    color: "#2b634b",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
    textTransform: "uppercase",
    textAlign: "center",
  },
  title: {
    ...s.heading,
    fontFamily: "BloomDisplay",
    fontSize: 30,
    letterSpacing: -0.4,
  },
  small: { ...s.text, fontSize: 14, color: t.muted, lineHeight: 20 },
  lead: { ...s.text, fontSize: 16.5, textAlign: "left" },
  line: { flexDirection: "row", alignItems: "center", gap: 12, width: "100%" },
  tile: {
    width: "100%",
    backgroundColor: "#fffdf5",
    borderRadius: 20,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    paddingVertical: 11,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    boxShadow:
      "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff, inset 0 -3px 0 #f4e3b866",
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: t.sage,
    borderWidth: 1.2,
    borderColor: "#25573628",
  },
  input: {
    fontFamily: t.body,
    fontSize: 16,
    color: t.ink,
    paddingHorizontal: 16,
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1.6,
    borderColor: "#7c522d44",
    width: "100%",
    backgroundColor: "#fffef8",
    boxShadow: "inset 0 2px 3px #14403012",
  },
  full: { width: "100%", minHeight: 52, borderRadius: 20 },
});
export function Heading({ label, title }: { label: string; title: string }) {
  return (
    <View style={{ alignItems: "center", gap: 6, marginBottom: 2 }}>
      <View
        style={{
          backgroundColor: "#14574214",
          borderRadius: 99,
          borderWidth: 1,
          borderColor: "#14574222",
          paddingHorizontal: 10,
          paddingVertical: 3,
        }}
      >
        <Text style={ui.over}>{label}</Text>
      </View>
      <Text style={ui.title}>{title}</Text>
      <View
        style={{
          width: 34,
          height: 3,
          borderRadius: 2,
          backgroundColor: "#d9a23b",
          opacity: 0.78,
        }}
      />
    </View>
  );
}
export function Tile({
  describe = false,
  title,
  note,
  icon,
  action,
  color = t.sage,
  art,
}: {
  describe?: boolean;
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
      accessibilityLabel={describe && note ? title + ", " + note : title}
      onPress={action}
      style={({ pressed }) => [
        ui.tile,
        pressed && {
          transform: [{ translateY: 2 }],
          boxShadow: "0 1px 0 #5c3a1d24",
          opacity: 0.92,
        },
      ]}
    >
      <View style={[ui.badge, { backgroundColor: color }]}>
        {art ?? (icon ? <Icon icon={icon} /> : <Flower seed={2} size={38} />)}
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={ui.lead}>{title}</Text>
        {note && <Text style={[ui.small, { textAlign: "left" }]}>{note}</Text>}
      </View>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: "#f3ebd2",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon icon="next" size={13} color="#5c4020" />
      </View>
    </Pressable>
  );
}
export const DOCK_HEIGHT = 70;
const tabs = [
  ["home", "home", "Home"],
  ["explore", "map", "Adventure"],
  ["living", "flower", "My garden"],
  ["community", "community", "Community"],
  ["profile", "user", "Profile"],
] as const;
type Tab = (typeof tabs)[number][0];
const section: Record<Screen, Tab> = {
  home: "home",
  fusion: "explore",
  season: "explore",
  stats: "home",
  explore: "explore",
  classic: "explore",
  adventure: "explore",
  living: "living",
  market: "living",
  botany: "living",
  symphony: "living",
  community: "community",
  social: "community",
  together: "community",
  game: "explore",
  win: "explore",
  daily: "explore",
  trails: "explore",
  masterpiece: "explore",
  details: "profile",
  discoveries: "living",
  treasures: "living",
  collection: "profile",
  postcard: "profile",
  ranking: "community",
  profile: "profile",
  signin: "profile",
  signup: "profile",
  history: "profile",
  settings: "profile",
  help: "profile",
};
export function Dock({
  screen,
  go,
  width,
}: {
  screen: Screen;
  go: Go;
  width: number;
}) {
  const windowWidth = useWindowDimensions().width;
  const active = section[screen];
  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{
        backgroundColor: "#fffbea",
        boxShadow: "0 -3px 10px #14443214",
      }}
    >
      <View
        testID="bottom-navigation"
        style={{
          alignSelf: "center",
          width: "100%",
          minHeight: DOCK_HEIGHT,
          paddingHorizontal: Math.max(4, (windowWidth - width) / 2),
          paddingVertical: 7,
          flexDirection: "row",
          borderTopColor: "#9e6e3a52",
          borderTopWidth: 2,
        }}
      >
        {tabs.map(([key, icon, title]) => {
          const isActive = active === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={title}
              accessibilityState={{ selected: isActive }}
              aria-pressed={isActive}
              onPress={() => go(key)}
              style={({ pressed }) => ({
                flex: 1,
                paddingVertical: 3,
                alignItems: "center",
                gap: 3,
                opacity: pressed ? 0.78 : 1,
              })}
            >
              <View
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 1,
                  borderRadius: 18,
                  borderWidth: isActive ? 1.2 : 0,
                  borderColor: "#2a755244",
                  backgroundColor: isActive ? "#dff3d8" : "transparent",
                }}
              >
                <HomeTabIcon icon={icon} />
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  s.text,
                  {
                    color: isActive ? "#125542" : t.muted,
                    fontWeight: isActive ? "700" : "600",
                    fontSize: width < 325 ? 11 : 12,
                  },
                ]}
              >
                {title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
