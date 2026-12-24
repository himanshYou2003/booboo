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
    borderBottomWidth: 1,
    borderBottomColor: "#21644229",
    paddingVertical: 12,
    paddingHorizontal: 4,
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
  botany: "living",
  symphony: "living",
  community: "community",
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
    <SafeAreaView edges={["bottom"]} style={{ backgroundColor: "#fffbea" }}>
      <View
        testID="bottom-navigation"
        style={{
          alignSelf: "center",
          width: "100%",
          minHeight: DOCK_HEIGHT,
          paddingHorizontal: Math.max(4, (windowWidth - width) / 2),
          paddingVertical: 7,
          flexDirection: "row",
          borderTopColor: "#e3d99f",
          borderTopWidth: 2,
        }}
      >
        {tabs.map(([key, icon, title]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{ selected: active === key }}
            aria-pressed={active === key}
            onPress={() => go(key)}
            style={{
              flex: 1,
              paddingVertical: 3,
              alignItems: "center",
              gap: 3,
            }}
          >
            <View
              style={{
                paddingHorizontal: 9,
                borderRadius: 20,
                backgroundColor: active === key ? t.sage : "transparent",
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
                  color: active === key ? t.deep : t.muted,
                  fontSize: width < 325 ? 11 : 12,
                },
              ]}
            >
              {title}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
