import {
  levelNumber,
  playerLevel,
  openLevel,
} from "../../levelMap/utils/trail";
import React from "react";
import { Text, Pressable, View, useWindowDimensions } from "react-native";
import { Save } from "../../../progress/game";
import {
  campaign,
  puzzle,
  Puzzle,
  today,
  date,
} from "../../../content/catalog";
import { Go, Heading, ui, Tile } from "../../../components/layout";
import { Btn, s } from "../../../components/controls";
import { Butterfly, Flower, Icon } from "../../../components/art";
import { t } from "../../../components/theme";
export function Home({
  save,
  width,
  start,
  go,
  user,
}: {
  save: Save;
  width: number;
  start: (p: Puzzle) => void;
  go: Go;
  user?: string;
}) {
  const n = save.order.length,
    day = today(),
    p = save.current;
  const small = useWindowDimensions().height < 740;
  const next =
    p.mode === "classic" || p.mode === "endless"
      ? openLevel(playerLevel(save))
      : p;
  const resume = save.runs[next.key]?.path.length ?? 0;
  const seed = puzzle("daily", Math.max(0, day));
  return (
    <View style={{ width, gap: small ? 12 : 20 }}>
      <View style={[ui.line, { justifyContent: "space-between" }]}>
        <Btn
          title={user ?? "Sign in"}
          icon="user"
          style={{ backgroundColor: t.paper }}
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
      <View
        style={[
          s.panel,
          {
            padding: small ? 16 : 23,
            paddingTop: small ? 21 : 32,
            borderRadius: 36,
            borderWidth: 1,
            borderColor: "#fff",
            gap: small ? 14 : 20,
          },
        ]}
      >
        <View style={{ alignItems: "center" }}>
          <View style={[s.row, { gap: 0, marginBottom: -6 }]}>
            <View style={{ transform: [{ rotate: "-16deg" }] }}>
              <Flower seed={2} size={34} />
            </View>
            <Flower layer seed={0} size={small ? 54 : 68} />
            <View style={{ transform: [{ rotate: "16deg" }] }}>
              <Flower seed={1} size={36} />
            </View>
          </View>
          <Text
            style={[
              s.heading,
              { fontSize: Math.min(width * 0.148, 68), letterSpacing: 4 },
            ]}
          >
            BLOOM
          </Text>
          <Text style={[ui.over, { letterSpacing: 3.2, fontSize: 10 }]}>
            The living garden
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue playing"
          onPress={() => start(next)}
          style={({ pressed }) => ({
            opacity: pressed ? 0.8 : 1,
            backgroundColor: t.deep,
            width: "100%",
            padding: 18,
            borderRadius: 24,
            gap: 16,
            overflow: "hidden",
          })}
        >
          <View
            style={{
              position: "absolute",
              right: -22,
              top: -32,
              opacity: 0.12,
              transform: [{ rotate: "12deg" }],
            }}
          >
            <Flower seed={5} size={156} />
          </View>
          <View style={[ui.line, { justifyContent: "space-between" }]}>
            <View style={{ gap: 4 }}>
              <Text
                style={[
                  ui.over,
                  { color: t.gold, textAlign: "left", fontSize: 10 },
                ]}
              >
                {resume ? "Continue" : n ? "Play next" : "Start playing"} ·{" "}
                {next.mode}
              </Text>
              <Text
                style={[
                  s.heading,
                  {
                    color: t.paper,
                    fontSize: next.title.length > 12 ? 23 : 31,
                    textAlign: "left",
                  },
                ]}
              >
                {next.mode === "endless"
                  ? "Level " + levelNumber(next)
                  : next.title}
              </Text>
            </View>
            <View
              style={[
                ui.badge,
                { backgroundColor: t.gold, width: 50, height: 50 },
              ]}
            >
              <Icon icon="play" />
            </View>
          </View>
          <View style={{ gap: 7 }}>
            <View
              style={{
                height: 5,
                backgroundColor: "#ffffff30",
                borderRadius: 6,
              }}
            >
              <View
                style={{
                  height: 5,
                  width: `${(n / campaign.length) * 100}%`,
                  backgroundColor: t.gold,
                  borderRadius: 6,
                }}
              />
            </View>
            <Text
              style={[
                ui.small,
                { color: "#daebd8", fontSize: 13, textAlign: "left" },
              ]}
            >
              {n} of {campaign.length} Classic flowers planted
            </Text>
          </View>
        </Pressable>
        <Tile
          title="Daily Seed"
          color={t.blush}
          art={<Flower seed={day >= 0 ? day % 8 : 3} size={39} />}
          note={
            day < 0
              ? "Opens 1 Dec 2026"
              : date(day) + (save.records[seed.key] ? " · Solved" : "")
          }
          action={() => go("daily")}
        />
        <View style={[ui.line, { gap: 10 }]}>
          <Btn
            title="My garden"
            style={{ flex: 1, paddingHorizontal: 6 }}
            icon="garden"
            action={() => go("garden")}
          />
          <Btn
            title="Level map"
            style={{ flex: 1, paddingHorizontal: 6, backgroundColor: t.lilac }}
            icon="grid"
            action={() => go("classic")}
          />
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
  const resume = Object.keys(save.records).reduce(
    (n, k) =>
      k.startsWith("endless/") ? Math.max(n, Number(k.split("/")[1]) + 1) : n,
    0,
  );
  return (
    <>
      <Heading title="Explore" label="Pick a puzzle" />
      <Tile
        title="Classic"
        note={
          "Level map · " +
          save.order.length +
          " / " +
          campaign.length +
          " planted"
        }
        icon="garden"
        action={() => go("classic")}
      />
      <Tile
        title="Daily Seed"
        note="Archive & Weekly Bloom"
        icon="calendar"
        color={t.blush}
        action={() => go("daily")}
      />
      <Tile
        title="Butterfly trails"
        note="194 target challenges"
        color={t.lilac}
        art={<Butterfly seed={1} />}
        action={() => go("trails")}
      />
      <Tile
        title="Masterpiece"
        note="Find another solution"
        art={<Flower seed={4} size={38} layer />}
        action={() => go("masterpiece")}
      />
      <Tile
        title={"Endless · Play " + (resume + 1)}
        note="Continue the numbered series"
        icon="star"
        color={t.lagoon}
        action={() => start(puzzle("endless", resume))}
      />
      <Tile
        title="Secret Garden"
        note={
          save.order.length >= 5
            ? "Visit your meadow to play"
            : "Plant five Classic flowers"
        }
        icon="garden"
        color={t.lilac}
        action={() => go("garden")}
      />
    </>
  );
}
