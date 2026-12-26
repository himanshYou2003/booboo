import React, { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, Vibration } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { Icon } from "../../components/art";
import { MarketComic } from "../stories/Stories";
import { Companion } from "../../components/Companion";
import { CoinBadge, CoinIcon } from "../../components/CoinBadge";
import { Btn, s } from "../../components/controls";
import { useScreenTab } from "../../navigation/tabState";
import { Heading, ui } from "../../components/layout";
import { t } from "../../components/theme";
import type { CompanionId } from "../../content/companions";
import {
  boardThemes,
  collectorRank,
  isItemUnlocked,
  marketCatalog,
  soundPacks,
  type BoardThemeId,
  type MarketCategory,
  type MarketItem,
  type SoundPackId,
} from "../../content/market";
import type { ScreenProps } from "../../hooks/useGame";
import { play, setSoundPack } from "../../platform/audio";
import {
  activeCompanionBonuses,
  buyMarketItem,
  coinBalance,
  earnedCoins,
  formatCoins,
  spentCoins,
} from "../../progress/coins";

const tabs: [MarketCategory, string][] = [
  ["companion", "Companions"],
  ["accessory", "Accessories"],
  ["prop", "Garden"],
  ["theme", "Themes"],
  ["sound", "Sounds"],
];

function MarketItemArt({ item }: { item: MarketItem }) {
  switch (item.targetId) {
    // Accessories
    case "leaf_hat":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M7 27C7 17 14 11 23 11C31 11 35 17 35 25C30 28 14 29 7 27Z"
            fill="#5eb862"
            stroke="#2a6835"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M11 26C17 22 25 21 33 23"
            fill="none"
            stroke="#c5f0b2"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <Path
            d="M22 11C23 7 27 6 29 8"
            fill="none"
            stroke="#3a7d44"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Ellipse cx={18} cy={17} rx={4} ry={2} fill="#9ee394" opacity={0.7} />
        </Svg>
      );
    case "scarf":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M9 17C14 13 28 13 33 17C34 21 30 24 21 24C12 24 8 21 9 17Z"
            fill="#f27a66"
            stroke="#94392c"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M23 22L29 22L31 34L24 33Z"
            fill="#ff9b85"
            stroke="#94392c"
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          <Path
            d="M13 18C18 20 24 20 29 18"
            fill="none"
            stroke="#ffd4c4"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <Line x1={25} y1={33.5} x2={25} y2={36.5} stroke="#94392c" strokeWidth={1.4} strokeLinecap="round" />
          <Line x1={28} y1={34} x2={28.5} y2={37} stroke="#94392c" strokeWidth={1.4} strokeLinecap="round" />
          <Line x1={30.5} y1={34} x2={31} y2={36.5} stroke="#94392c" strokeWidth={1.4} strokeLinecap="round" />
        </Svg>
      );
    case "glasses":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Circle cx={13.5} cy={22} r={7} fill="#d7f1ff" stroke="#5c4932" strokeWidth={2} />
          <Circle cx={28.5} cy={22} r={7} fill="#d7f1ff" stroke="#5c4932" strokeWidth={2} />
          <Path d="M20.5 21C21 19.5 21.5 19.5 22 21" fill="none" stroke="#5c4932" strokeWidth={2} strokeLinecap="round" />
          <Line x1={4.5} y1={20} x2={6.5} y2={21} stroke="#5c4932" strokeWidth={2} strokeLinecap="round" />
          <Line x1={35.5} y1={21} x2={37.5} y2={20} stroke="#5c4932" strokeWidth={2} strokeLinecap="round" />
          <Path d="M10.5 19L13.5 17.5" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M25.5 19L28.5 17.5" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
      );
    case "cape":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M14 11L28 11L35 32C30 35 25 32 21 34C17 32 12 35 7 32Z"
            fill="#b686eb"
            stroke="#5a3885"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Path
            d="M15 11C18 15 24 15 27 11"
            fill="#e4c7ff"
            stroke="#5a3885"
            strokeWidth={1.5}
          />
          <Circle cx={21} cy={14} r={2.4} fill="#ffd859" stroke="#8f5c14" strokeWidth={1.2} />
          <Circle cx={21} cy={24} r={2.2} fill="#ffe49e" />
          <Circle cx={17.5} cy={25.5} r={1.6} fill="#f4d8ff" />
          <Circle cx={24.5} cy={25.5} r={1.6} fill="#f4d8ff" />
        </Svg>
      );
    case "star_halo":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Ellipse
            cx={21}
            cy={23}
            rx={13}
            ry={5.5}
            fill="none"
            stroke="#e8a11c"
            strokeWidth={3.2}
          />
          <Ellipse
            cx={21}
            cy={23}
            rx={13}
            ry={5.5}
            fill="none"
            stroke="#fff3b0"
            strokeWidth={1.3}
          />
          <Path
            d="M21 7L22.6 11.4L27 13L22.6 14.6L21 19L19.4 14.6L15 13L19.4 11.4Z"
            fill="#ffd859"
            stroke="#9c6311"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          <Circle cx={11} cy={15} r={1.6} fill="#ffd859" />
          <Circle cx={31.5} cy={15.5} r={1.4} fill="#ffd859" />
        </Svg>
      );

    // Garden Props
    case "wind_chimes":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path d="M10 11C16 7 26 7 32 11" fill="none" stroke="#7c5230" strokeWidth={2.6} strokeLinecap="round" />
          <Rect x={12} y={13} width={3.2} height={15} rx={1.6} fill="#a8d88a" stroke="#3f6e38" strokeWidth={1.2} />
          <Rect x={19.4} y={12} width={3.2} height={18} rx={1.6} fill="#d2ed9a" stroke="#3f6e38" strokeWidth={1.2} />
          <Rect x={26.8} y={13} width={3.2} height={14} rx={1.6} fill="#a8d88a" stroke="#3f6e38" strokeWidth={1.2} />
          <Line x1={21} y1={30} x2={21} y2={35} stroke="#7c5230" strokeWidth={1.3} />
          <Path d="M18.5 34L23.5 34L22.5 38.5L19.5 38.5Z" fill="#ff9e8a" stroke="#994235" strokeWidth={1} />
        </Svg>
      );
    case "glow_mushrooms":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Circle cx={21} cy={22} r={14} fill="#8df0d8" opacity={0.28} />
          <Rect x={12.5} y={24} width={4} height={9} rx={2} fill="#e8f7ec" stroke="#3c7d6d" strokeWidth={1.2} />
          <Path d="M7.5 25C7.5 18 11 15 14.5 15C18 15 21.5 18 21.5 25Z" fill="#5ce1c6" stroke="#246e62" strokeWidth={1.5} />
          <Rect x={24.5} y={21} width={4.6} height={12} rx={2.2} fill="#e8f7ec" stroke="#3c7d6d" strokeWidth={1.2} />
          <Path d="M18.5 22C18.5 14 22.5 10.5 26.8 10.5C31.2 10.5 35 14 35 22Z" fill="#47d1b6" stroke="#246e62" strokeWidth={1.6} />
          <Circle cx={24.5} cy={15.5} r={1.8} fill="#d7fff4" />
          <Circle cx={29.5} cy={17} r={1.4} fill="#d7fff4" />
          <Circle cx={13.5} cy={19.5} r={1.4} fill="#d7fff4" />
        </Svg>
      );
    case "koi_pond":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Ellipse cx={21} cy={22} rx={15} ry={10.5} fill="#5ec0e8" stroke="#4f7c61" strokeWidth={2.2} />
          <Ellipse cx={21} cy={22} rx={11} ry={7} fill="#87dbf7" opacity={0.6} />
          <Path d="M14 21C16.5 18.5 20.5 18.5 22.5 20.5C20 22.5 16.5 22.5 14 21Z" fill="#ff7d47" />
          <Path d="M23 25.5C25.5 23.5 28.5 23.5 30 25C28 26.8 25.2 26.8 23 25.5Z" fill="#fff5e6" />
          <Circle cx={13} cy={26.5} r={3.2} fill="#6cc270" stroke="#366e3d" strokeWidth={1.2} />
          <Circle cx={13} cy={26.5} r={1.3} fill="#ffb3c6" />
        </Svg>
      );
    case "stone_bridge":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path d="M6 31C14 28 28 28 36 31" fill="none" stroke="#6ec5e6" strokeWidth={3} strokeLinecap="round" />
          <Path
            d="M7 29C10 17 32 17 35 29L30 29C27.5 22 14.5 22 12 29Z"
            fill="#d4d0c4"
            stroke="#6e6b60"
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          <Path d="M9 22C15 15 27 15 33 22" fill="none" stroke="#9d998c" strokeWidth={2.2} strokeLinecap="round" />
          <Circle cx={12} cy={20} r={2} fill="#88c474" />
          <Circle cx={30} cy={20} r={1.8} fill="#88c474" />
        </Svg>
      );
    case "tea_pavilion":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M6 19C12 16 17 12 21 9C25 12 30 16 36 19L32 21L10 21Z"
            fill="#d9874a"
            stroke="#73411e"
            strokeWidth={1.7}
            strokeLinejoin="round"
          />
          <Rect x={12} y={21} width={2.8} height={12} fill="#a86434" />
          <Rect x={27.2} y={21} width={2.8} height={12} fill="#a86434" />
          <Rect x={9} y={32} width={24} height={3.2} rx={1.5} fill="#8c542b" />
          <Circle cx={21} cy={25} r={2.4} fill="#ffe07a" stroke="#b8731b" strokeWidth={1.1} />
          <Line x1={21} y1={21} x2={21} y2={22.6} stroke="#73411e" strokeWidth={1.2} />
        </Svg>
      );
    case "crystal_fountain":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Ellipse cx={21} cy={31} rx={13} ry={4.5} fill="#8bd6f7" stroke="#3c7b9e" strokeWidth={1.6} />
          <Path
            d="M21 10L25.5 20L21 29L16.5 20Z"
            fill="#d4f4ff"
            stroke="#4287ad"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path d="M17 16C13 15 11 20 12 26" fill="none" stroke="#8bd6f7" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M25 16C29 15 31 20 30 26" fill="none" stroke="#8bd6f7" strokeWidth={1.8} strokeLinecap="round" />
          <Circle cx={21} cy={7.5} r={1.6} fill="#ffffff" />
        </Svg>
      );

    // Sound Packs
    case "music_box":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Rect x={9} y={18} width={22} height={14} rx={3.5} fill="#f2b866" stroke="#87541c" strokeWidth={1.7} />
          <Path d="M9 18L14 13L31 13L31 18Z" fill="#ffd996" stroke="#87541c" strokeWidth={1.6} strokeLinejoin="round" />
          <Circle cx={34} cy={25} r={2.5} fill="none" stroke="#87541c" strokeWidth={1.7} />
          <Path d="M21 15V8L26 7V11" fill="none" stroke="#6c3f0d" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={19.5} cy={15.5} r={1.8} fill="#6c3f0d" />
        </Svg>
      );
    case "harp":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M13 33V12C13 9 20 9 24 14C28 19 30 16 31 20L25 33Z"
            fill="none"
            stroke="#b57428"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <Line x1={17} y1={12} x2={17} y2={32} stroke="#6ea87d" strokeWidth={1.3} />
          <Line x1={21} y1={13} x2={21} y2={32} stroke="#6ea87d" strokeWidth={1.3} />
          <Line x1={25} y1={16} x2={25} y2={32} stroke="#6ea87d" strokeWidth={1.3} />
          <Rect x={11} y={32} width={16} height={3} rx={1.5} fill="#b57428" />
        </Svg>
      );
    case "crystal_bells":
      return (
        <Svg width={42} height={42} viewBox="0 0 42 42">
          <Path
            d="M15 14C15 10 21 10 21 14L23.5 26H12.5Z"
            fill="#c7eeff"
            stroke="#3d7fa3"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Path
            d="M23 17C23 13.5 28.5 13.5 28.5 17L30.5 27.5H21Z"
            fill="#e4f7ff"
            stroke="#3d7fa3"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <Circle cx={18} cy={28} r={1.8} fill="#ffd859" />
          <Circle cx={25.8} cy={29.5} r={1.6} fill="#ffd859" />
          <Path d="M10 13C8 15 8 18 10 20" fill="none" stroke="#7ac4e6" strokeWidth={1.5} strokeLinecap="round" />
          <Path d="M32 15C34 17 34 20 32 22" fill="none" stroke="#7ac4e6" strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      );
    default:
      return <CoinIcon size={30} />;
  }
}

export function MarketScreen({ save, set, go, user }: ScreenProps) {
  const [comic, readComic] = useState<CompanionId>();
  const [category, setCategory] = useScreenTab<MarketCategory>(
    "market",
    "companion",
  );
  const [message, setMessage] = useState("");
  const [showEarn, toggleEarn] = useState(false);
  const tabScrollRef = useRef<ScrollView>(null);
  const [tabScroll, setTabScroll] = useState({ x: 0, content: 0, width: 0 });
  const canScrollLeft = tabScroll.x > 6;
  const canScrollRight =
    tabScroll.content > tabScroll.width + 6 &&
    tabScroll.x < tabScroll.content - tabScroll.width - 6;

  const lifetime = useMemo(() => earnedCoins(save), [save]);
  const spent = useMemo(() => spentCoins(save.world?.unlocked), [save.world?.unlocked]);
  const balance = Math.max(0, lifetime - spent);
  const bonuses = useMemo(
    () => activeCompanionBonuses(save.world?.unlocked, save.companion),
    [save.world?.unlocked, save.companion],
  );
  const rank = collectorRank(lifetime);
  const items = useMemo(
    () => marketCatalog.filter((item) => item.category === category),
    [category],
  );
  const unlockedCount = useMemo(
    () => marketCatalog.filter((item) => isItemUnlocked(save, item.id)).length,
    [save],
  );

  function isEquipped(item: MarketItem): boolean {
    switch (item.category) {
      case "companion":
        return (save.companion ?? "pip") === item.targetId;
      case "accessory":
        return save.world?.marketAccessory === item.targetId;
      case "prop":
        return !!save.world?.props?.includes(item.targetId);
      case "theme":
        return (save.world?.boardTheme ?? "meadow_classic") === item.targetId;
      case "sound":
        return (save.world?.soundPack ?? "marimba") === item.targetId;
    }
  }

  function equip(item: MarketItem) {
    set((prev) => {
      if (!isItemUnlocked(prev, item.id)) return prev;
      switch (item.category) {
        case "companion":
          return { ...prev, companion: item.targetId as CompanionId, pip: true };
        case "accessory":
          return {
            ...prev,
            world: {
              ...prev.world,
              marketAccessory:
                prev.world?.marketAccessory === item.targetId
                  ? undefined
                  : item.targetId,
            },
          };
        case "prop": {
          const list = prev.world?.props ?? [];
          const has = list.includes(item.targetId);
          return {
            ...prev,
            world: {
              ...prev.world,
              props: has
                ? list.filter((p) => p !== item.targetId)
                : [...list, item.targetId],
            },
          };
        }
        case "theme":
          return {
            ...prev,
            world: {
              ...prev.world,
              boardTheme:
                prev.world?.boardTheme === item.targetId
                  ? "meadow_classic"
                  : item.targetId,
            },
          };
        case "sound":
          setSoundPack(
            prev.world?.soundPack === item.targetId
              ? "marimba"
              : (item.targetId as SoundPackId),
          );
          return {
            ...prev,
            world: {
              ...prev.world,
              soundPack:
                prev.world?.soundPack === item.targetId
                  ? "marimba"
                  : item.targetId,
            },
          };
      }
    });
    if (item.category === "sound" && save.sound) {
      setSoundPack(item.targetId as SoundPackId);
      play(12, true, false, 6);
    }
  }

  function unlockAndEquip(item: MarketItem) {
    if (coinBalance(save) < item.price) {
      setMessage(
        `Need ${formatCoins(item.price - balance)} more coins to unlock ${item.title}.`,
      );
      return;
    }
    set((prev) => {
      const next = buyMarketItem(prev, item.id);
      switch (item.category) {
        case "companion":
          return { ...next, companion: item.targetId as CompanionId, pip: true };
        case "accessory":
          return {
            ...next,
            world: { ...next.world, marketAccessory: item.targetId },
          };
        case "prop":
          return {
            ...next,
            world: {
              ...next.world,
              props: [
                ...new Set([...(next.world?.props ?? []), item.targetId]),
              ],
            },
          };
        case "theme":
          return {
            ...next,
            world: { ...next.world, boardTheme: item.targetId },
          };
        case "sound":
          setSoundPack(item.targetId as SoundPackId);
          return {
            ...next,
            world: { ...next.world, soundPack: item.targetId },
          };
      }
    });
    if (save.sound) play(12, true, true, 6);
    if (save.vibrate) Vibration.vibrate(25);
    setMessage(`${item.title} unlocked and equipped!`);
  }

  const ratio = rank.nextAt
    ? Math.min(
        1,
        (lifetime - rank.floor) / Math.max(1, rank.nextAt - rank.floor),
      )
    : 1;

  return (
    <>
      {comic && (
        <MarketComic id={comic} save={save} name={user?.name} close={() => readComic(undefined)} />
      )}
      <View
        style={{
          width: "100%",
          borderRadius: 22,
          borderWidth: 2,
          borderColor: "#543115",
          backgroundColor: "#8c5627",
          padding: 3.5,
          boxShadow: "0 4px 0 #4a2a12, 0 8px 12px #0b332828",
        }}
      >
        <View
          style={{
            width: "100%",
            borderRadius: 18,
            borderWidth: 1.2,
            borderColor: "#ffe19a55",
            backgroundColor: "#114f3d",
            paddingHorizontal: 13,
            paddingVertical: 11,
            gap: 8,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: "BloomDisplay",
                  fontSize: 23,
                  color: "#fffdf6",
                  textAlign: "left",
                }}
              >
                Garden Market
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: t.body,
                  fontSize: 11.5,
                  color: "#bce8d1",
                  textAlign: "left",
                }}
              >
                ★ {rank.title} · {unlockedCount}/{marketCatalog.length} collected
              </Text>
            </View>
            <CoinBadge coins={balance} />
          </View>

          <View style={{ gap: 4 }}>
            <View
              style={{
                width: "100%",
                height: 7,
                borderRadius: 99,
                backgroundColor: "#06231b",
                borderWidth: 1,
                borderColor: "#ffe19a40",
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${Math.max(4, Math.round(ratio * 100))}%`,
                  height: "100%",
                  borderRadius: 99,
                  backgroundColor: "#ffd24c",
                }}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 6,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: t.body,
                  fontSize: 10.5,
                  color: "#ffe58f",
                  flexShrink: 1,
                }}
              >
                {rank.nextTitle && rank.nextAt
                  ? `${formatCoins(rank.nextAt - lifetime)} to ${rank.nextTitle}`
                  : "Max rank reached!"}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: t.body,
                  fontSize: 10.5,
                  color: "#a7dec0",
                }}
              >
                {formatCoins(lifetime)} lifetime
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          width: "100%",
          borderRadius: 18,
          backgroundColor: "#efe7cb",
          borderWidth: 1.5,
          borderColor: "#7c4f2a44",
          padding: 4,
          boxShadow: "inset 0 2px 3px #5c3a1d22",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <ScrollView
          ref={tabScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            setTabScroll((prev) => (prev.width === w ? prev : { ...prev, width: w }));
          }}
          onContentSizeChange={(cw) => {
            setTabScroll((prev) => (prev.content === cw ? prev : { ...prev, content: cw }));
          }}
          onScroll={(e) => {
            const x = e.nativeEvent.contentOffset.x;
            setTabScroll((prev) =>
              Math.abs(prev.x - x) < 2 ? prev : { ...prev, x },
            );
          }}
          contentContainerStyle={{
            gap: 4,
            paddingRight: canScrollRight ? 28 : 2,
            paddingLeft: canScrollLeft ? 28 : 0,
          }}
        >
          {tabs.map(([id, title]) => {
            const selected = category === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                aria-selected={selected}
                onPress={() => {
                  setCategory(id);
                  setMessage("");
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 13,
                  paddingVertical: 7,
                  minHeight: 36,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: selected ? "#125542" : "transparent",
                  borderWidth: selected ? 1.2 : 0,
                  borderColor: "#0c382c",
                  boxShadow: selected ? "0 2px 0 #092c22" : undefined,
                  opacity: pressed && !selected ? 0.7 : 1,
                })}
              >
                <Text
                  style={{
                    fontFamily: t.body,
                    fontSize: 13,
                    fontWeight: "700",
                    color: selected ? "#fff7d6" : "#3d5949",
                  }}
                >
                  {title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {canScrollLeft && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 44,
              justifyContent: "center",
              alignItems: "flex-start",
              paddingLeft: 5,
            }}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox="0 0 44 44" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="tabFadeL" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset={0} stopColor="#efe7cb" stopOpacity={1} />
                    <Stop offset={0.62} stopColor="#efe7cb" stopOpacity={0.92} />
                    <Stop offset={1} stopColor="#efe7cb" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={44} height={44} fill="url(#tabFadeL)" />
              </Svg>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous categories"
              onPress={() =>
                tabScrollRef.current?.scrollTo({
                  x: Math.max(0, tabScroll.x - 120),
                  animated: true,
                })
              }
              style={({ pressed }) => ({
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: "#fffdf4",
                borderWidth: 1.4,
                borderColor: "#7c4f2a66",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 0 #5c3a1d33",
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Icon icon="back" size={12} color="#125542" />
            </Pressable>
          </View>
        )}

        {canScrollRight && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: 44,
              justifyContent: "center",
              alignItems: "flex-end",
              paddingRight: 5,
            }}
          >
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox="0 0 44 44" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="tabFadeR" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset={0} stopColor="#efe7cb" stopOpacity={0} />
                    <Stop offset={0.38} stopColor="#efe7cb" stopOpacity={0.92} />
                    <Stop offset={1} stopColor="#efe7cb" stopOpacity={1} />
                  </LinearGradient>
                </Defs>
                <Rect x={0} y={0} width={44} height={44} fill="url(#tabFadeR)" />
              </Svg>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More categories"
              onPress={() =>
                tabScrollRef.current?.scrollTo({
                  x: Math.min(tabScroll.content - tabScroll.width, tabScroll.x + 120),
                  animated: true,
                })
              }
              style={({ pressed }) => ({
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: "#fffdf4",
                borderWidth: 1.4,
                borderColor: "#7c4f2a66",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 0 #5c3a1d33",
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Icon icon="next" size={12} color="#125542" />
            </Pressable>
          </View>
        )}
      </View>

      {!!message && (
        <View
          style={{
            width: "100%",
            backgroundColor: "#dff3e2",
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "#2a7d5244",
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Text
            accessibilityLiveRegion="polite"
            style={[s.text, { fontSize: 13, color: "#125542" }]}
          >
            {message}
          </Text>
        </View>
      )}

      {category === "companion" && (
        <Text
          style={{
            fontFamily: t.body,
            fontSize: 12,
            color: "#2b5c44",
            textAlign: "center",
          }}
        >
          ✦ {bonuses.unlockedCompanions}/20 companion powers active
          {bonuses.globalPct > 0
            ? ` · +${bonuses.globalPct}% global coins`
            : " · Powers stack permanently"}
        </Text>
      )}

      <View
        style={{
          width: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          rowGap: 10,
        }}
      >
        {items.map((item) => {
          const owned = isItemUnlocked(save, item.id);
          const active = owned && isEquipped(item);
          const affordable = balance >= item.price;
          return (
            <View
              key={item.id}
              style={{
                width: "48.5%",
                backgroundColor: owned ? "#f5fbe8" : "#fffdf5",
                borderRadius: 20,
                padding: 10,
                gap: 7,
                justifyContent: "space-between",
                borderWidth: active ? 2 : 1.6,
                borderColor: active ? "#125542" : "#7c4f2a42",
                boxShadow: active
                  ? "0 4px 0 #0d3e3033, inset 0 2px 0 #ffffff"
                  : "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
              }}
            >
              <View style={{ gap: 6, alignItems: "center" }}>
                <View
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 4,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: t.body,
                      fontSize: 9.5,
                      fontWeight: "700",
                      letterSpacing: 0.9,
                      color: "#4a6b58",
                      textTransform: "uppercase",
                    }}
                  >
                    {item.tier}
                  </Text>
                  {owned && (
                    <View
                      style={{
                        backgroundColor: active ? "#125542" : "#dcefdc",
                        borderRadius: 99,
                        paddingHorizontal: 6,
                        paddingVertical: 1.5,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: t.body,
                          fontSize: 9.5,
                          fontWeight: "700",
                          color: active ? "#ffe58f" : "#1a5c44",
                        }}
                      >
                        {active ? "Active" : "Owned"}
                      </Text>
                    </View>
                  )}
                </View>

                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 20,
                    backgroundColor: item.accent + "40",
                    borderWidth: 1.2,
                    borderColor: "#2557361f",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {item.category === "companion" ? (
                    <Companion
                      id={item.targetId as CompanionId}
                      size={46}
                    />
                  ) : item.category === "theme" ? (
                    <View
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 17,
                        backgroundColor:
                          boardThemes[item.targetId as BoardThemeId]?.sky[0] ??
                          item.accent,
                        borderWidth: 3,
                        borderColor:
                          boardThemes[item.targetId as BoardThemeId]?.lawn[0] ??
                          t.forest,
                      }}
                    />
                  ) : (
                    <MarketItemArt item={item} />
                  )}
                </View>

                <View style={{ width: "100%", alignItems: "center", gap: 2 }}>
                  <Text
                    numberOfLines={1}
                    style={[
                      s.text,
                      { fontSize: 15, fontWeight: "700", color: t.ink },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={{
                      fontFamily: t.body,
                      fontSize: 11,
                      lineHeight: 14.5,
                      color: item.powerSummary ? "#784912" : t.muted,
                      textAlign: "center",
                    }}
                  >
                    {item.powerSummary
                      ? `✦ ${item.powerSummary}`
                      : item.description}
                  </Text>
                </View>
              </View>

              <View style={{ width: "100%", gap: 5 }}>
                {item.category === "companion" && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Read ${item.title} comic`}
                    onPress={() => readComic(item.targetId as CompanionId)}
                    style={({ pressed }) => ({
                      minHeight: 44, justifyContent: "center", alignItems: "center",
                      borderRadius: 12, backgroundColor: "#ffedb5", opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text style={{ fontFamily: t.body, color: "#452d14", fontWeight: "800", fontSize: 13 }}>
                      {owned ? "Read comic" : "Free chapter"}
                    </Text>
                  </Pressable>
                )}
                {item.category === "sound" && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Preview ${item.title}`}
                    onPress={() => {
                      const prev = (save.world?.soundPack ?? "marimba") as SoundPackId;
                      setSoundPack(item.targetId as SoundPackId);
                      play(12, true, false, 6);
                      setTimeout(() => setSoundPack(prev), 350);
                    }}
                    style={({ pressed }) => ({
                      width: "100%",
                      minHeight: 32,
                      borderRadius: 12,
                      backgroundColor: "#eef6e8",
                      borderWidth: 1,
                      borderColor: "#25573633",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 11.5,
                        fontWeight: "700",
                        color: "#1b5942",
                      }}
                    >
                      ♪ Preview
                    </Text>
                  </Pressable>
                )}

                {owned ? (
                  <Pressable
                    accessibilityRole="button"
                    disabled={
                      active &&
                      item.category !== "prop" &&
                      item.category !== "accessory"
                    }
                    onPress={() => equip(item)}
                    style={({ pressed }) => ({
                      width: "100%",
                      minHeight: 36,
                      borderRadius: 14,
                      backgroundColor: active ? "#e2f0e0" : "#125542",
                      borderWidth: 1.4,
                      borderColor: active ? "#2b6b4d55" : "#0c382c",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: active ? undefined : "0 2px 0 #092c22",
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: t.body,
                        fontSize: 12.5,
                        fontWeight: "700",
                        color: active ? "#1b5942" : "#fff7d6",
                      }}
                    >
                      {active
                        ? item.category === "prop" || item.category === "accessory"
                          ? "Hide"
                          : "Equipped"
                        : item.category === "prop"
                          ? "Display"
                          : "Equip"}
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Unlock ${item.title} for ${formatCoins(item.price)} coins`}
                    disabled={!affordable}
                    onPress={() => unlockAndEquip(item)}
                    style={({ pressed }) => ({
                      width: "100%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                      minHeight: 36,
                      borderRadius: 14,
                      backgroundColor: affordable ? "#ffce49" : "#e5eadf",
                      borderWidth: 1.5,
                      borderColor: affordable ? "#8c5714" : "#b8c4b5",
                      boxShadow: affordable ? "0 2px 0 #73440d" : undefined,
                      opacity: pressed ? 0.78 : affordable ? 1 : 0.72,
                    })}
                  >
                    <CoinIcon size={15} />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: t.body,
                        fontSize: 12.5,
                        fontWeight: "700",
                        color: affordable ? "#533109" : t.muted,
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {formatCoins(item.price)}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <Btn
        title={showEarn ? "Hide earning guide" : "How to earn Bloom Coins"}
        action={() => toggleEarn(!showEarn)}
      />
      {showEarn && (
        <View
          style={{
            width: "100%",
            backgroundColor: t.paper,
            borderRadius: 18,
            padding: 12,
            gap: 4,
          }}
        >
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Classic clear: +12 (+8 shortest route, +5 for 4+ fusion)
          </Text>
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Daily Seed: +20 (+10 shortest) · Weekly Bloom: +75
          </Text>
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Endless: +10 (+5 shortest) · Butterfly Trails: +15
          </Text>
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Masterpiece alternate routes: +12 per extra solution
          </Text>
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Adventure lessons (+25), Seasons (+30/+50), Guardians (+40/+100)
          </Text>
          <Text style={[ui.small, { textAlign: "left" }]}>
            • Field Guide quests (+50), Together hybrids (+25), Legendary (+150)
          </Text>
        </View>
      )}

      <View style={s.row}>
        <Btn title="Play puzzle" icon="play" active action={() => go("classic")} />
        <Btn title="My garden" icon="garden" action={() => go("living")} />
      </View>
    </>
  );
}

