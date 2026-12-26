import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon, type IconName } from "./art";
import { t } from "./theme";

export type TabItem<T extends string> = {
  key: T;
  label: string;
  icon?: IconName;
  badge?: string | number;
};

export function SegmentedTabs<T extends string>({
  items,
  active,
  onSelect,
}: {
  items: readonly TabItem<T>[];
  active: T;
  onSelect: (key: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.track}>
      {items.map((item) => {
        const selected = item.key === active;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={
              item.badge !== undefined
                ? `${item.label}, ${item.badge}`
                : item.label
            }
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => [
              styles.tab,
              selected && styles.tabActive,
              pressed && !selected && { opacity: 0.72 },
            ]}
          >
            {item.icon && (
              <Icon
                icon={item.icon}
                size={14}
                color={selected ? "#ffe58f" : "#3a5c4b"}
              />
            )}
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[styles.label, selected && styles.labelActive]}
            >
              {item.label}
            </Text>
            {item.badge !== undefined && (
              <View style={[styles.badge, selected && styles.badgeActive]}>
                <Text
                  style={[styles.badgeText, selected && styles.badgeTextActive]}
                >
                  {item.badge}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 4,
    borderRadius: 18,
    backgroundColor: "#efe7cb",
    borderWidth: 1.5,
    borderColor: "#7c4f2a44",
    boxShadow: "inset 0 2px 3px #5c3a1d22",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 38,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tabActive: {
    backgroundColor: "#125542",
    borderWidth: 1.2,
    borderColor: "#0c382c",
    boxShadow: "0 2px 0 #092c22, inset 0 1px 0 #4ab89255",
  },
  label: {
    fontFamily: t.body,
    fontSize: 13,
    fontWeight: "700",
    color: "#3d5949",
    flexShrink: 1,
  },
  labelActive: {
    color: "#fff7d6",
  },
  badge: {
    backgroundColor: "#dfd4ae",
    borderRadius: 99,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  badgeActive: {
    backgroundColor: "#ffe58f28",
    borderWidth: 1,
    borderColor: "#ffe58f66",
  },
  badgeText: {
    fontFamily: t.body,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#4a5f52",
  },
  badgeTextActive: {
    color: "#ffe58f",
  },
});

