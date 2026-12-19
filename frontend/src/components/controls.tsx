import { t } from "./theme";
import React from "react";
import { Pressable, Text, StyleSheet, ViewStyle } from "react-native";
import { Icon, IconName, cream, ink } from "./art";
export const s = StyleSheet.create({
  text: { fontFamily: t.body, fontSize: 16, color: ink, textAlign: "center" },
  heading: {
    fontFamily: t.title,
    color: ink,
    fontSize: 27,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  panel: {
    backgroundColor: cream,
    borderRadius: t.radius,
    padding: 16,
    gap: 14,
    alignItems: "center",
    boxShadow: t.shadow,
  },
  button: {
    backgroundColor: t.sage,
    paddingHorizontal: 15,
    minHeight: 45,
    borderRadius: 24,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    backgroundColor: cream,
    width: 44,
    height: 44,
    paddingHorizontal: 0,
    boxShadow: "0 3px 8px #10393428",
  },
});
export function Btn({
  title,
  icon,
  action,
  active,
  disabled,
  style,
  access,
  children,
}: {
  title?: string;
  icon?: IconName;
  action: () => void;
  active?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  access?: string;
  children?: React.ReactNode;
}) {
  const color = active ? cream : ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={access ?? title}
      disabled={disabled}
      onPress={action}
      style={({ pressed }) => [
        s.button,
        active && { backgroundColor: ink },
        style,
        { opacity: disabled ? 0.48 : pressed ? 0.7 : 1 },
      ]}
    >
      {children}
      {icon && <Icon icon={icon} color={color} />}
      {title && <Text style={[s.text, { color }]}>{title}</Text>}
    </Pressable>
  );
}

export const nav = (
  title: string,
  action: () => void,
  icon?: "garden" | "close",
) => (
  <Btn
    active
    title={title}
    icon={icon}
    style={{
      paddingHorizontal: 24,
      minHeight: 49,
      boxShadow: "0 3px 10px #0d352f50",
      borderColor: "#ffffff66",
      borderWidth: 1,
    }}
    action={action}
  />
);
