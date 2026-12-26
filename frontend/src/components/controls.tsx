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
    paddingHorizontal: 8,
    gap: 12,
    alignItems: "center",
  },
  button: {
    backgroundColor: t.sage,
    paddingHorizontal: 16,
    minHeight: 45,
    borderRadius: 24,
    borderWidth: 1.6,
    borderColor: "#25573666",
    boxShadow: "0 3px 0 #265439, inset 0 2px 0 #ffffff85",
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
        active && {
          backgroundColor: "#125542",
          borderColor: "#0c382c",
          boxShadow: "0 3px 0 #092c22, inset 0 2px 0 #4ab89255",
        },
        style,
        { opacity: disabled ? 0.48 : 1 },
        pressed && {
          transform: [
            { translateY: 2.5 },
            { perspective: 480 },
            { rotateX: "6deg" },
          ],
          boxShadow: active ? "0 1px 0 #092c22" : "0 1px 0 #265439",
        },
      ]}
    >
      {children}
      {icon && <Icon icon={icon} color={color} />}
      {title && <Text style={[s.text, { color, flexShrink: 1 }]}>{title}</Text>}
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
      borderColor: "#ffe19a66",
      borderWidth: 1.5,
    }}
    action={action}
  />
);
