import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { Flower, Icon } from "../../../components/art";
import { CoinIcon } from "../../../components/CoinBadge";
import { s } from "../../../components/controls";
import { t } from "../../../components/theme";
import { campaign } from "../../../content/catalog";
import { formatCoins } from "../../../progress/coins";
import { ribbonScore } from "../../../progress/formatScore";

type Props = {
  width: number;
  small: boolean;
  rankTitle: string;
  coins: number;
  earned: number;
  totalPoints?: number;
  best?: number;
  solved?: number;
  perfect?: number;
  planted: number;
  onOpenStats: () => void;
};

function PlaqueBackdrop() {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { borderRadius: 20, overflow: "hidden" },
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 150"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="feltGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset={0} stopColor="#1c6e58" />
            <Stop offset={0.55} stopColor="#114f3d" />
            <Stop offset={1} stopColor="#09342a" />
          </LinearGradient>
          <RadialGradient id="feltGlow" cx="50%" cy="20%" r="60%">
            <Stop offset={0} stopColor="#5de0a6" stopOpacity={0.18} />
            <Stop offset={1} stopColor="#09342a" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={360} height={150} fill="url(#feltGrad)" />
        <Rect x={0} y={0} width={360} height={150} fill="url(#feltGlow)" />
        <Rect
          x={5}
          y={5}
          width={350}
          height={140}
          rx={15}
          fill="none"
          stroke="#ffe29a"
          strokeWidth={1.4}
          opacity={0.45}
        />
      </Svg>
    </View>
  );
}

function CrestBanner({ title, small }: { title: string; small: boolean }) {
  return (
    <View style={[styles.crestWrap, { marginBottom: small ? -12 : -14 }]}>
      <View
        style={[
          styles.crestRibbon,
          {
            paddingHorizontal: small ? 18 : 22,
            paddingVertical: small ? 3.5 : 4.5,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: 14, overflow: "hidden" }]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 220 32" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="crestGold" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset={0} stopColor="#fff4a8" />
                <Stop offset={0.48} stopColor="#ffd24c" />
                <Stop offset={1} stopColor="#e59722" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={220} height={32} fill="url(#crestGold)" />
            <Path d="M8 5Q110 1 212 5" stroke="#fffce0" strokeWidth={2.2} opacity={0.78} fill="none" />
          </Svg>
        </View>
        <Text
          numberOfLines={1}
          style={[
            s.heading,
            styles.crestText,
            { fontSize: small ? 11.5 : 12.5 },
          ]}
        >
          {title.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

export function HomeGameCard({
  width,
  small,
  rankTitle,
  coins,
  totalPoints,
  perfect,
  planted,
  onOpenStats,
}: Props) {
  const pointsLabel =
    totalPoints !== undefined ? ribbonScore(totalPoints) : "…";
  const perfectCount = perfect ?? 0;

  const counters = [
    {
      key: "coins",
      label: "COINS",
      value: formatCoins(coins),
      accent: "#ffe58f",
      art: <CoinIcon size={small ? 22 : 24} />,
    },
    {
      key: "points",
      label: "POINTS",
      value: pointsLabel,
      accent: "#fffdf6",
      art: <Icon icon="cup" size={small ? 20 : 22} color={t.gold} />,
    },
    {
      key: "petals",
      label: "PETALS",
      value: perfect !== undefined ? String(perfectCount) : "…",
      accent: "#ffdf9e",
      art: <Icon icon="star" size={small ? 20 : 22} color={t.gold} />,
    },
    {
      key: "planted",
      label: "PLANTED",
      value: String(planted),
      accent: "#d9ffea",
      art: <Flower seed={0} size={small ? 22 : 24} />,
    },
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Player scores. ${rankTitle}. ${formatCoins(coins)} Bloom Coins, ${pointsLabel} total points, ${perfectCount} gold petals, ${planted} of ${campaign.length} planted. Open score details`}
      onPress={onOpenStats}
      style={({ pressed }) => ({
        width: Math.min(width, 392),
        alignItems: "center",
        opacity: pressed ? 0.93 : 1,
        transform: [{ translateY: pressed ? 2 : 0 }],
      })}
    >
      <CrestBanner title={rankTitle} small={small} />

      <View
        style={[
          styles.woodFrame,
          {
            width: "100%",
            padding: small ? 4 : 5,
          },
        ]}
      >
        <View
          style={[
            styles.feltBoard,
            {
              paddingTop: small ? 18 : 20,
              paddingBottom: small ? 10 : 12,
              paddingHorizontal: small ? 10 : 12,
              gap: small ? 7 : 9,
            },
          ]}
        >
          <PlaqueBackdrop />

          {[counters.slice(0, 2), counters.slice(2, 4)].map((pair, rowIdx) => (
            <View key={rowIdx} style={[styles.gridRow, { gap: small ? 8 : 10 }]}>
              {pair.map((item) => (
                <View
                  key={item.key}
                  style={[
                    styles.counterSlot,
                    {
                      paddingVertical: small ? 7 : 9,
                      paddingHorizontal: small ? 10 : 12,
                      gap: small ? 8 : 10,
                    },
                  ]}
                >
                  <View style={styles.iconBox}>{item.art}</View>
                  <View style={styles.counterBody}>
                    <Text numberOfLines={1} style={styles.counterLabel}>
                      {item.label}
                    </Text>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        s.heading,
                        styles.counterValue,
                        {
                          fontSize: small ? 19 : 22,
                          color: item.accent,
                        },
                      ]}
                    >
                      {item.value}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  crestWrap: {
    zIndex: 2,
    alignItems: "center",
  },
  crestRibbon: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#603917",
    backgroundColor: "#ffd24c",
    boxShadow: "0 3px 0 #4d2b10, 0 4px 6px #07281f44",
  },
  crestText: {
    fontFamily: "BloomDisplay",
    color: "#522d0c",
    letterSpacing: 1.1,
  },
  woodFrame: {
    borderRadius: 25,
    borderWidth: 2.5,
    borderColor: "#4f2d13",
    backgroundColor: "#8c5627",
    boxShadow:
      "inset 0 2px 0 #d59a54, inset 0 -3px 0 #5c3416, 0 5px 0 #4d2c12, 0 9px 14px #0b33283c",
  },
  feltBoard: {
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: "#0c3529",
    backgroundColor: "#114f3d",
    overflow: "hidden",
  },
  gridRow: {
    flexDirection: "row",
    width: "100%",
  },
  counterSlot: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ffe19a22",
    backgroundColor: "#072c2375",
  },
  iconBox: {
    width: 28,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  counterBody: {
    flex: 1,
    minWidth: 0,
  },
  counterLabel: {
    fontFamily: t.body,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#9fdcc0",
    textAlign: "left",
  },
  counterValue: {
    fontFamily: "BloomDisplay",
    fontVariant: ["tabular-nums"],
    textAlign: "left",
    lineHeight: 24,
    textShadowColor: "#041b14",
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
  },
});
