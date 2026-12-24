import { useSeedDay } from "../../../hooks/useSeedDay";
import { ribbonScore } from "../../../progress/formatScore";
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
import { Btn, s } from "../../../components/controls";
import { Butterfly, Flower, Icon } from "../../../components/art";
import { Logo } from "../../../components/Logo";
import { t } from "../../../components/theme";
import { GardenScene } from "../../living/GardenScene";

import Svg, { Path } from "react-native-svg";
import { PlayFinish, ScoreRibbon, TrailMap } from "./HomeArt";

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
  const { height, fontScale } = useWindowDimensions();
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
  const scale = Math.min(
    width,
    Math.max(
      158,
      (available - (small ? 417 : 465) - (save.pip ? 42 : 0)) * 0.98,
    ),
  );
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
  const totals: [string, number | string][] = [
    ["Classic pts", stats?.classic ?? "…"],
    ["Best score", stats?.best ?? "…"],
    ["Planted", n],
  ];
  const showStatIcons =
    width / fontScale >=
    ((stats?.classic ?? 0) >= 1000 || n >= 100 ? 391 : n >= 10 ? 365 : 335);
  const level =
    next.mode === "endless" || next.mode === "classic"
      ? "Level " + levelNumber(next)
      : next.title;
  return (
    <View
      style={{
        width,
        alignItems: "center",
        gap: small ? 6 : 10,
        flexGrow: 1,
        justifyContent: "space-between",
      }}
    >
      <View style={[ui.line, { justifyContent: "space-between" }]}>
        <Btn
          title={user ?? "Sign in"}
          icon="user"
          style={{ backgroundColor: t.paper, maxWidth: "55%" }}
          action={() => go(user ? "profile" : "signin")}
        />
        <View style={s.row}>
          <Btn
            icon="help"
            access="Field notes"
            style={s.circle}
            action={() => go("help")}
          />
          <Btn
            icon={save.sound ? "sound" : "mute"}
            access="Sound settings"
            style={s.circle}
            action={() => go("settings")}
          />
        </View>
      </View>
      <View style={{ width, alignItems: "center", gap: small ? 8 : 14 }}>
        <View style={{ paddingVertical: 4 }}>
          <Logo width={Math.min(width * 0.96, small ? 263 : 352) * 0.81} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            "Score details. " +
            totals.map(([label, value]) => label + " " + value).join(", ") +
            " of " +
            campaign.length
          }
          onPress={() => go("stats")}
          style={({ pressed }) => ({
            width: "100%",
            alignItems: "center",
            opacity: pressed ? 0.88 : 1,
          })}
        >
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: small ? 11 : 15,
              paddingHorizontal: width * 0.065,
            }}
          >
            <ScoreRibbon />
            {totals.map(([title, value], i) => (
              <View
                key={title}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderLeftWidth: i ? 1 : 0,
                  borderColor: "#ffffff42",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    gap: 4,
                    alignItems: "center",
                    maxWidth: "100%",
                  }}
                >
                  {showStatIcons &&
                    (i === 2 ? (
                      <Flower seed={0} size={19} />
                    ) : (
                      <Icon
                        icon={i === 0 ? "cup" : "star"}
                        size={17}
                        color={t.gold}
                      />
                    ))}
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={[
                      s.heading,
                      {
                        color: t.paper,
                        fontSize: width < 335 ? 16 : 19,
                        flexShrink: 1,
                      },
                    ]}
                  >
                    {typeof value === "number" ? ribbonScore(value) : value}
                  </Text>
                </View>
                <Text
                  style={[
                    s.text,
                    { color: "#d2f7de", fontSize: width < 335 ? 11 : 12 },
                  ]}
                >
                  {title}
                </Text>
              </View>
            ))}
            <Icon icon="next" size={15} color={t.gold} />
          </View>
        </Pressable>
      </View>
      <View style={{ width, alignItems: "center" }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Visit my garden"
          onPress={() => go("living")}
          style={{ borderWidth: 3, borderColor: t.paper, borderRadius: 26 }}
        >
          <GardenScene
            save={{ ...save, pip: false }}
            width={Math.min(width - 10, scale * 1.25)}
          />
        </Pressable>

        {save.pip && (
          <View
            style={{ width: "100%", height: small ? 58 : 76, marginTop: -12 }}
          >
            <RoamingCompanion
              id={save.companion}
              size={small ? 43 : 54}
              reduced={reduced}
            />
          </View>
        )}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: "6%",
            top: "16%",
            transform: [{ rotate: "-22deg" }],
          }}
        >
          <Butterfly seed={4} size={small ? 25 : 36} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            right: "9%",
            top: "5%",
            transform: [{ rotate: "24deg" }],
          }}
        >
          <Butterfly seed={3} size={small ? 22 : 31} />
        </View>
      </View>
      <View
        style={{
          alignItems: "center",
          gap: small ? 14 : 21,
          width: "100%",
          paddingBottom: 8,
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
            gap: width < 335 ? 7 : 14,
            width: "87%",
            maxWidth: 318,
            minHeight: small ? 62 : 75,
            borderRadius: 42,
            borderWidth: 3,
            borderColor: "#603e22",
            backgroundColor: "#ffce49",
            transform: [{ translateY: pressed ? 5 : 0 }],
            boxShadow: pressed
              ? "0 2px 0 #603e22"
              : "inset 0 5px 0 #ffe993, 0 5px 0 #dc8424, 0 8px 0 #603e22, 0 12px 10px #13443144",
          })}
        >
          <PlayFinish />
          <View>
            <Svg width={30} height={32} viewBox="0 0 30 32">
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
                { fontFamily: "BloomDisplay", fontSize: small ? 23 : 27 },
              ]}
            >
              {action}
            </Text>
            <Text style={[s.text, { fontSize: 14 }]}>
              {level}
              {resume
                ? " · " + resume + (resume === 1 ? " move" : " moves")
                : destination !== level
                  ? " · " + destination
                  : ""}
            </Text>
          </View>
        </Pressable>
        <View style={[ui.line, { justifyContent: "center", gap: 10 }]}>
          <Btn
            access={"Daily Seed, " + daily}
            action={() => go("daily")}
            style={{
              backgroundColor: t.paper,
              flex: 1,
              paddingHorizontal: 4,
              borderColor: "#81502e",
              boxShadow: "0 3px 0 #67452a, inset 0 -4px 0 #f6dfa1",
              minHeight: 54,
            }}
          >
            <Flower seed={day >= 0 ? day % 8 : 3} size={32} />
            <View style={{ flexShrink: 1 }}>
              <Text style={s.text}>Daily Seed</Text>
              <Text style={[ui.small, { fontSize: 12 }]}>{daily}</Text>
            </View>
          </Btn>
          <Btn
            access={`Level map, ${n} of ${campaign.length} planted, ${progress}`}
            action={() => go("classic")}
            style={{
              backgroundColor: t.paper,
              flex: 1,
              paddingHorizontal: 4,
              borderColor: "#81502e",
              boxShadow: "0 3px 0 #67452a, inset 0 -4px 0 #f6dfa1",
              minHeight: 54,
            }}
          >
            <TrailMap />
            <View style={{ flexShrink: 1 }}>
              <Text style={s.text}>Level map</Text>
              <Text style={[ui.small, { fontSize: 12 }]}>{progress}</Text>
            </View>
          </Btn>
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
  const level = playerLevel(save);
  const endlessReady = level > campaign.length;
  return (
    <>
      <Heading title="Adventure" label="Pick a puzzle" />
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
      <Tile
        title="Personal quests"
        note="Earn flowers for your field guide"
        icon="cup"
        action={() => go("botany")}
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
      {endlessReady && (
        <Tile
          title={"Endless · Play " + (level - campaign.length)}
          note="Continue the numbered series"
          icon="star"
          color={t.lagoon}
          action={() => start(openLevel(level))}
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
    </>
  );
}
