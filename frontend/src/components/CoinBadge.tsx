import React from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { formatCoins } from "../progress/coins";
import { s } from "./controls";

export function CoinIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx={14} cy={14} r={12.5} fill="#e69a1f" stroke="#7a4812" strokeWidth={1.8} />
      <Circle cx={14} cy={13.4} r={10} fill="#ffd859" />
      <Circle cx={14} cy={13.4} r={7.6} fill="none" stroke="#e8a329" strokeWidth={1.2} />
      <Path
        d="M14 8.2C15.5 10.6 17.8 11.4 18.8 13.4C16.8 14.3 15.4 16 14 18.4C12.6 16 11.2 14.3 9.2 13.4C10.2 11.4 12.5 10.6 14 8.2Z"
        fill="#fff6c7"
        stroke="#c97b16"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <Circle cx={14} cy={13.4} r={1.8} fill="#e69a1f" />
    </Svg>
  );
}

export function CoinBadge({
  coins,
  onPress,
}: {
  coins: number;
  onPress?: () => void;
}) {
  const label = formatCoins(coins);
  const body = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#fff8db",
        borderColor: "#c88625",
        borderWidth: 1.5,
        borderRadius: 22,
        paddingHorizontal: 10,
        paddingVertical: 6,
        minHeight: 38,
        maxWidth: 120,
        boxShadow: "0 2px 0 #b87a24",
      }}
    >
      <CoinIcon size={20} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          s.heading,
          {
            fontSize: 15,
            color: "#6c3f0d",
            fontVariant: ["tabular-nums"],
            flexShrink: 1,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bloom Coins, ${coins.toLocaleString("en-US")}. Open Garden Market`}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      {body}
    </Pressable>
  );
}

