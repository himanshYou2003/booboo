import { useSeedDay } from "../../../hooks/useSeedDay";
import { RoamingCompanion } from "../../../components/RoamingCompanion";
import {
  region,
  sectionOf,
  levelNumber,
  playerLevel,
  openLevel,
} from "../../levelMap/utils/trail";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useScoreSummary } from "../../../hooks/useScoreSummary";

import { Text, Pressable, View, useWindowDimensions } from "react-native";
import { Save } from "../../../progress/game";
import {
  campaign,
  puzzle,
  Puzzle,
  secret,
  trails,
  masterpiece,
} from "../../../content/catalog";
import { secretUnlocked } from "../../garden/plots";
import { Go, Heading, ui, Tile } from "../../../components/layout";
import { SegmentedTabs } from "../../../components/SegmentedTabs";
import { useScreenTab } from "../../../navigation/tabState";
import { Btn, s } from "../../../components/controls";
import { Butterfly, Flower, Icon } from "../../../components/art";
import { Logo } from "../../../components/Logo";
import { CoinIcon } from "../../../components/CoinBadge";
import { coinBalance, earnedCoins, formatCoins } from "../../../progress/coins";
import { collectorRank, isItemUnlocked, marketCatalog } from "../../../content/market";
import { t } from "../../../components/theme";
import { HomeGameCard } from "../components/HomeGameCard";

import Svg, { Path } from "react-native-svg";
import { PlayFinish, TrailMap } from "./HomeArt";

export function Home({
  save,
  width,
  start,
  go,
  user,
  reduced,
}: {
  save: Save;
  width: number;
  start: (p: Puzzle) => void;
  go: Go;
  reduced: boolean;
  user?: string;
}) {
  const n = save.order.length,
    day = useSeedDay(),
    p = save.current;
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom;
  const small = available < 780;
  const stats = useScoreSummary(save.records);
  const next =
    p.mode === "classic" || p.mode === "endless"
      ? openLevel(playerLevel(save))
      : p;
  const resume = save.runs[next.key]?.path.length ?? 0;
  const seed = puzzle("daily", Math.max(0, day));
  const coins = coinBalance(save);
  const earned = earnedCoins(save);
  const rank = collectorRank(earned);
  const totalPoints = stats
    ? Object.values(stats.modes).reduce((sum, m) => sum + m.points, 0)
    : undefined;
  const nextUnlock = React.useMemo(() => {
    const locked = marketCatalog.filter((item) => !isItemUnlocked(save, item.id));
    if (!locked.length) return undefined;
    return locked.reduce((best, item) => (item.price < best.price ? item : best));
  }, [save]);
  const unlockRatio = nextUnlock
    ? Math.min(1, coins / Math.max(1, nextUnlock.price))
    : 0;
  const unlockReady = !!nextUnlock && coins >= nextUnlock.price;
  const daily =
    day < 0
      ? "Dec 1, 2026"
      : save.records[seed.key]
        ? "Solved today"
        : save.runs[seed.key]?.path.length
          ? "In progress"
          : "Ready today";
  const destination =
    next.mode === "classic" || next.mode === "endless"
      ? region(sectionOf(levelNumber(next)))
      : next.title;
  const action = resume
    ? "Continue"
    : save.records[next.key]
      ? "Play again"
      : n
        ? "Play next"
        : "Play";
  const progress =
    Number(((n / campaign.length) * 100).toFixed(1)) + "% Classic";
  const level =
    next.mode === "endless" || next.mode === "classic"
      ? "Level " + levelNumber(next)
      : next.title;
  return (
    <View
      style={{
        width,
        flex: 1,
        alignItems: "center",
        justifyContent: "space-between",
        gap: small ? 4 : 8,
      }}
    >
      <View style={[ui.line, { justifyContent: "space-between", gap: 6 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={user ?? "Sign in"}
          onPress={() => go(user ? "profile" : "signin")}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 7,
            backgroundColor: "#fffdf4",
            borderColor: "#744724",
            borderWidth: 1.8,
            borderRadius: 22,
            paddingLeft: 5,
            paddingRight: 12,
            paddingVertical: 4,
            minHeight: 38,
            maxWidth: "44%",
            transform: [{ translateY: pressed ? 2 : 0 }],
            boxShadow: pressed
              ? "0 1px 0 #563218"
              : "0 3px 0 #563218, inset 0 2px 0 #ffffff, inset 0 -3px 0 #f3dfad",
          })}
        >
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: "#e3f3e6",
              borderWidth: 1.2,
              borderColor: "#1d6b5255",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon icon="user" size={14} color="#125542" />
          </View>
          <Text
            numberOfLines={1}
            style={[s.text, { fontSize: 13.5, color: "#2c3d32", flexShrink: 1 }]}
          >
            {user ?? "Sign in"}
          </Text>
        </Pressable>

        <View style={[s.row, { gap: 6 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Field notes"
            onPress={() => go("help")}
            style={({ pressed }) => ({
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: "#fffdf4",
              borderColor: "#744724",
              borderWidth: 1.8,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ translateY: pressed ? 2 : 0 }],
              boxShadow: pressed
                ? "0 1px 0 #563218"
                : "0 3px 0 #563218, inset 0 2px 0 #ffffff, inset 0 -3px 0 #f3dfad",
            })}
          >
            <Icon icon="help" size={18} color="#285943" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sound settings"
            onPress={() => go("settings")}
            style={({ pressed }) => ({
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: "#fffdf4",
              borderColor: "#744724",
              borderWidth: 1.8,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ translateY: pressed ? 2 : 0 }],
              boxShadow: pressed
                ? "0 1px 0 #563218"
                : "0 3px 0 #563218, inset 0 2px 0 #ffffff, inset 0 -3px 0 #f3dfad",
            })}
          >
            <Icon icon={save.sound ? "sound" : "mute"} size={18} color="#285943" />
          </Pressable>
        </View>
      </View>

      <View
        style={{
          width,
          alignItems: "center",
          gap: small ? 4 : 6,
          position: "relative",
        }}
      >
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: "4%",
            top: small ? 2 : 6,
            transform: [{ rotate: "-18deg" }],
            opacity: 0.9,
          }}
        >
          <Butterfly seed={4} size={small ? 22 : 28} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            right: "5%",
            top: small ? 0 : 4,
            transform: [{ rotate: "20deg" }],
            opacity: 0.9,
          }}
        >
          <Butterfly seed={3} size={small ? 20 : 25} />
        </View>
        <Logo width={Math.min(width * 0.92, small ? 250 : 326) * 0.8} />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            backgroundColor: "#0f4b3ae0",
            borderWidth: 1.2,
            borderColor: "#ffe19a77",
            borderRadius: 99,
            paddingHorizontal: 11,
            paddingVertical: 3,
            boxShadow: "0 2px 6px #0b332828",
          }}
        >
          <Icon icon="garden" size={11} color="#ffe19a" />
          <Text
            numberOfLines={1}
            style={{
              fontFamily: t.body,
              fontSize: 10.5,
              fontWeight: "700",
              letterSpacing: 1.1,
              color: "#fff5d1",
            }}
          >
            {destination.toUpperCase()}
          </Text>
        </View>
      </View>
      <View style={{ width, alignItems: "center" }}>
        <HomeGameCard
          width={width}
          small={small}
          rankTitle={rank.title}
          coins={coins}
          earned={earned}
          totalPoints={totalPoints}
          best={stats?.best}
          solved={stats?.solved}
          perfect={stats?.perfect}
          planted={n}
          onOpenStats={() => go("stats")}
        />

        {save.pip && (
          <View
            style={{ width: "100%", height: small ? 44 : 56, marginTop: 2 }}
          >
            <RoamingCompanion
              id={save.companion}
              size={small ? 36 : 44}
              reduced={reduced}
            />
          </View>
        )}
      </View>
      <View
        style={{
          alignItems: "center",
          gap: small ? 8 : 12,
          width: "100%",
          paddingBottom: small ? 2 : 6,
        }}
      >
        <Pressable
          accessibilityRole="button"
          testID="play-puzzle"
          accessibilityLabel={
            action +
            ", " +
            level +
            (resume
              ? ", " +
                resume +
                (resume === 1 ? " move played" : " moves played")
              : destination !== level
                ? ", " + destination
                : "")
          }
          onPress={() => start(next)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: width < 335 ? 7 : 12,
            width: "92%",
            maxWidth: 332,
            minHeight: small ? 56 : 66,
            borderRadius: 36,
            borderWidth: 3,
            borderColor: "#603e22",
            backgroundColor: "#ffce49",
            transform: [{ translateY: pressed ? 4 : 0 }],
            boxShadow: pressed
              ? "0 2px 0 #603e22"
              : "inset 0 4px 0 #ffe993, 0 4px 0 #dc8424, 0 7px 0 #603e22, 0 10px 10px #13443138",
          })}
        >
          <PlayFinish />
          <View>
            <Svg width={small ? 26 : 28} height={small ? 28 : 30} viewBox="0 0 30 32">
              <Path
                d="M4 6Q4 1 9 4L26 14Q30 16 26 19L9 29Q4 32 4 26Z"
                fill="#136349"
                stroke="#103e34"
                strokeWidth={2.5}
              />
              <Path d="M7 7L21 15L8 11V21Z" fill="#69ad6c" />
            </Svg>
          </View>
          <View style={{ maxWidth: "74%" }}>
            <Text
              style={[
                s.heading,
                { fontFamily: "BloomDisplay", fontSize: small ? 21 : 25 },
              ]}
            >
              {action}
            </Text>
            <Text numberOfLines={1} style={[s.text, { fontSize: small ? 13 : 14 }]}>
              {level}
              {resume
                ? " · " + resume + (resume === 1 ? " move" : " moves")
                : destination !== level
                  ? " · " + destination
                  : ""}
            </Text>
          </View>
        </Pressable>

        <View style={[ui.line, { justifyContent: "space-between", gap: 8 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Daily Seed, " + daily}
            onPress={() => go("daily")}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: "#fffdf4",
              borderRadius: 20,
              borderWidth: 2,
              borderColor: "#6e4321",
              paddingHorizontal: 6,
              paddingVertical: small ? 7 : 9,
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: small ? 78 : 88,
              boxShadow: pressed
                ? "0 1px 0 #543217"
                : "0 4px 0 #543217, inset 0 2px 0 #ffffff, inset 0 -4px 0 #f2d99b",
              transform: [{ translateY: pressed ? 2 : 0 }],
            })}
          >
            <View
              style={{
                width: small ? 34 : 38,
                height: small ? 34 : 38,
                borderRadius: 19,
                backgroundColor: "#eaf6e4",
                borderWidth: 1.2,
                borderColor: "#b8d9ac",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <Flower seed={day >= 0 ? day % 8 : 3} size={small ? 23 : 26} />
              {daily === "Ready today" && (
                <View
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -2,
                    width: 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: "#2d7f55",
                    borderWidth: 1.5,
                    borderColor: "#fffdf4",
                  }}
                />
              )}
            </View>
            <Text
              numberOfLines={1}
              style={[s.text, { fontSize: small ? 12 : 13, color: "#2d3f32" }]}
            >
              Daily Seed
            </Text>
            <Text
              numberOfLines={1}
              style={[ui.small, { fontSize: 10.5, lineHeight: 13 }]}
            >
              {daily}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Level map, ${n} of ${campaign.length} planted, ${progress}`}
            onPress={() => go("classic")}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: "#fffdf4",
              borderRadius: 20,
              borderWidth: 2,
              borderColor: "#6e4321",
              paddingHorizontal: 6,
              paddingVertical: small ? 7 : 9,
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: small ? 78 : 88,
              boxShadow: pressed
                ? "0 1px 0 #543217"
                : "0 4px 0 #543217, inset 0 2px 0 #ffffff, inset 0 -4px 0 #f2d99b",
              transform: [{ translateY: pressed ? 2 : 0 }],
            })}
          >
            <View
              style={{
                width: small ? 34 : 38,
                height: small ? 34 : 38,
                borderRadius: 19,
                backgroundColor: "#ebf4fa",
                borderWidth: 1.2,
                borderColor: "#b8d4e6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrailMap />
            </View>
            <Text
              numberOfLines={1}
              style={[s.text, { fontSize: small ? 12 : 13, color: "#2d3f32" }]}
            >
              Level map
            </Text>
            <Text
              numberOfLines={1}
              style={[ui.small, { fontSize: 10.5, lineHeight: 13 }]}
            >
              {progress}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              nextUnlock
                ? unlockReady
                  ? `Ready to unlock ${nextUnlock.title} in Garden Market`
                  : `Garden Market. Next unlock ${nextUnlock.title}, ${formatCoins(coins)} of ${formatCoins(nextUnlock.price)} Bloom Coins`
                : "Garden Market. All items unlocked"
            }
            onPress={() => go("market")}
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: unlockReady ? "#fff2b2" : "#fff8df",
              borderRadius: 20,
              borderWidth: 2,
              borderColor: unlockReady ? "#b87419" : "#8f5b20",
              paddingHorizontal: 6,
              paddingVertical: small ? 7 : 9,
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: small ? 78 : 88,
              boxShadow: pressed
                ? "0 1px 0 #663f12"
                : "0 4px 0 #663f12, inset 0 2px 0 #fffdf0, inset 0 -4px 0 #f0cb6c",
              transform: [{ translateY: pressed ? 2 : 0 }],
            })}
          >
            <View
              style={{
                width: small ? 34 : 38,
                height: small ? 34 : 38,
                borderRadius: 19,
                backgroundColor: "#ffefc0",
                borderWidth: 1.2,
                borderColor: "#deb252",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <CoinIcon size={small ? 23 : 26} />
              {unlockReady && (
                <View
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -2,
                    width: 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: "#2d7f55",
                    borderWidth: 1.5,
                    borderColor: "#fffdf4",
                  }}
                />
              )}
            </View>
            <Text
              numberOfLines={1}
              style={[
                s.text,
                { fontSize: small ? 12 : 13, color: "#5d370c" },
              ]}
            >
              {unlockReady ? "Market!" : "Market"}
            </Text>
            {nextUnlock ? (
              <View style={{ width: "100%", alignItems: "center", gap: 3 }}>
                <Text
                  numberOfLines={1}
                  style={[
                    ui.small,
                    {
                      fontSize: 10.5,
                      lineHeight: 13,
                      color: unlockReady ? "#1f6d47" : "#785324",
                      fontVariant: ["tabular-nums"],
                    },
                  ]}
                >
                  {unlockReady
                    ? "Ready!"
                    : `${formatCoins(coins)}/${formatCoins(nextUnlock.price)}`}
                </Text>
                <View
                  style={{
                    width: "88%",
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: "#e8cf86",
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${Math.round(unlockRatio * 100)}%`,
                      height: "100%",
                      borderRadius: 2,
                      backgroundColor: unlockReady ? "#2d7f55" : "#d68c1e",
                    }}
                  />
                </View>
              </View>
            ) : (
              <Text
                numberOfLines={1}
                style={[ui.small, { fontSize: 10.5, lineHeight: 13, color: "#785324" }]}
              >
                All unlocked
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}
export function Modes({
  save,
  go,
  start,
}: {
  save: Save;
  go: Go;
  start: (p: Puzzle) => void;
}) {
  const day = useSeedDay();
  const unlocked = secret.filter((_, i) =>
    secretUnlocked(i, save.order.length),
  ).length;
  const perPage = 5;
  const pages = Math.ceil(unlocked / perPage);
  const [gardenPage, turn] = React.useState(() => Math.max(0, pages - 1));
  const page = Math.max(0, Math.min(pages - 1, gardenPage));
  const gardens = Array.from(
    { length: Math.min(perPage, unlocked - page * perPage) },
    (_, i) => puzzle("secret", page * perPage + i),
  );
  const [modeTab, setModeTab] = useScreenTab<"play" | "challenges">(
    "explore",
    "play",
  );
  const level = playerLevel(save);
  const endlessReady = level > campaign.length;
  return (
    <>
      <Heading title="Adventure" label="Pick a puzzle" />
      <SegmentedTabs
        active={modeTab}
        onSelect={setModeTab}
        items={[
          { key: "play", label: "Play", icon: "garden" },
          {
            key: "challenges",
            label: "Challenges",
            icon: "cup",
            badge: unlocked > 0 ? unlocked : undefined,
          },
        ]}
      />
      {modeTab === "play" && (
        <View style={{ width: "100%", gap: 9 }}>
          <Tile
            title="Level map"
            note={"Continue at level " + level}
            icon="garden"
            action={() => go("classic")}
          />
          <Tile
            title="Magic trails"
            note="New rules, seasonal puzzles & guardians"
            icon="star"
            color={t.gold}
            action={() => go("adventure")}
          />
          {day >= 0 && (
            <Tile
              title="Daily Seed"
              note="Archive & Weekly Bloom"
              icon="calendar"
              color={t.blush}
              action={() => go("daily")}
            />
          )}
          {save.order.length > 0 && (
            <Tile
              title="Legendary Bloom"
              note={
                save.world?.peak === 10
                  ? "Golden sun earned · Play again"
                  : "Can you merge ten flowers in one tap?"
              }
              icon="star"
              color={t.blush}
              action={() => go("fusion")}
            />
          )}
          {endlessReady && (
            <Tile
              title={"Endless · Play " + (level - campaign.length)}
              note="Continue the numbered series"
              icon="star"
              color={t.lagoon}
              action={() => start(openLevel(level))}
            />
          )}
        </View>
      )}
      {modeTab === "challenges" && (
        <View style={{ width: "100%", gap: 9 }}>
          <Tile
            title="Personal quests"
            note="Earn flowers for your field guide"
            icon="cup"
            action={() => go("botany")}
          />
          <Tile
            title="Butterfly trails"
            note={trails.length.toLocaleString("en-US") + " target challenges"}
            color={t.lilac}
            art={<Butterfly seed={1} />}
            action={() => go("trails")}
          />
          {masterpiece.some((p) => p.i < level || save.records[p.key]) && (
            <Tile
              title="Masterpiece"
              note={
                masterpiece.length.toLocaleString("en-US") +
                " puzzles with alternate solutions"
              }
              art={<Flower seed={4} size={38} layer />}
              action={() => go("masterpiece")}
            />
          )}
          {pages > 1 && (
            <>
              <Text style={ui.over}>
                Secret gardens · {unlocked} of {secret.length}
              </Text>
              <View style={s.row}>
                <Btn
                  icon="back"
                  access="Previous secret gardens"
                  disabled={!page}
                  action={() => turn(page - 1)}
                />
                <Text style={s.text}>
                  {page * perPage + 1}–{page * perPage + gardens.length} of{" "}
                  {unlocked}
                </Text>
                <Btn
                  icon="next"
                  access="Next secret gardens"
                  disabled={page + 1 >= pages}
                  action={() => turn(page + 1)}
                />
              </View>
            </>
          )}
          {gardens.map((garden) => (
            <Tile
              key={garden.key}
              title={garden.i === 0 ? "Secret Garden" : garden.title}
              note={
                save.runs[garden.key]?.path.length
                  ? "Continue puzzle"
                  : save.records[garden.key]
                    ? "Play again"
                    : "Play puzzle"
              }
              icon="garden"
              color={t.lilac}
              action={() => start(garden)}
            />
          ))}
        </View>
      )}
    </>
  );
}
