import { TrophyRoom } from "../../trophies/TrophyRoom";
import { TrophyReveal } from "../../trophies/TrophyFlower";
import { trophyTitle,goalsFor } from "../../trophies/collections";
import { goalMatches, trophyFor } from "../../../engine/trophies";
import {
  RoamingCompanion,
  VictoryMessage,
} from "../../../components/RoamingCompanion";
import React from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  StyleSheet,
} from "react-native";

import { Btn, s } from "../../../components/controls";
import { Icon, IconName, name } from "../../../components/art";
import { Prize, Laurel } from "../components/Prize";
import { DOCK_HEIGHT } from "../../../components/layout";
import { TOP_BAR_HEIGHT } from "../../../components/TopBar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import { usePlayer } from "../../symphony/Symphony";
import { DailyCommunity } from "../../community/Community";
import { mix } from "../../../progress/game";
import { milestones } from "../../living/landscape";
import { useSeedDay } from "../../../hooks/useSeedDay";
import { trails, meadow, weekDays } from "../../../content/catalog";
import {
  levelNumber,
  playerLevel,
  openLevel,
} from "../../levelMap/utils/trail";
import { fusionIndex, fusions, peakMerge } from "../../../engine/fusion";
import { meadowMastery } from "../../../progress/mastery";
import { score, shortestMoves } from "../../../progress/score";
import {
  coinBalance,
  formatCoins,
  puzzleCoinBreakdown,
} from "../../../progress/coins";
import { isItemUnlocked, marketCatalog } from "../../../content/market";
import { CoinIcon } from "../../../components/CoinBadge";
import type { ScreenProps } from "../../../hooks/useGame";
export function WinScreen({
  save,
  set,
  user,
  go,
  start,
  details,
  journal,
  reduced,
}: Pick<
  ScreenProps,
  "save" | "set" | "user" | "go" | "start" | "details" | "journal" | "reduced"
>) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available =
    height - insets.top - insets.bottom - DOCK_HEIGHT - TOP_BAR_HEIGHT;
  const compact = available < 686;
  const w = Math.min(width - 28, 470);
  const p = save.current;
  const day = useSeedDay();
  const player = usePlayer();
  const [room,inspect]=React.useState(false);
  const b = save.records[p.key]?.flowers[0];
  const trophy = b&&p.mode==="classic"?trophyFor(p.i+1,b.path):undefined;
  const goal = trophy && save.world?.trophyGoals?.find(g=>g.level===trophy.level);
  const discoveries = trophy ? goalsFor(trophy.level) : [];
  if (!b) return <Btn title="Back to puzzle" action={() => start(p)} />;
  const pitch = (path: number[]) =>
    path.map((c) => (c % 5) + (c < 10 ? 5 : 0)).join("");
  const other = save.records[p.key].flowers.find(
    (f) => pitch(f.path) !== pitch(b.path),
  );
  const milestone =
    p.mode === "classic" && save.order.length === p.i + 1
      ? milestones.find(([n]) => n === save.order.length)
      : undefined;
  const shortest = shortestMoves(p);
  const power = peakMerge(p.board, b.path);
  const coinReward = puzzleCoinBreakdown(p, save.records[p.key], save);
  const balance = coinBalance(save);
  const nextUnlock = marketCatalog.find(
    (item) => !isItemUnlocked(save, item.id) && balance >= item.price,
  );
  const canShare = ["classic", "daily", "trail"].includes(p.mode);
  const section = Math.floor(p.i / 10);
  const mastery =
    p.mode === "classic" ? meadowMastery(save.records, section) : undefined;
  const daily = p.mode === "daily" || p.mode === "weekly";
  const planted =
    p.mode === "daily"
      ? weekDays(Math.floor(p.i / 7)).filter(
          (q) => q.i <= day && save.records[q.key],
        ).length
      : 0;
  const unlock = section === 0 ? 5 : (section + 1) * 10;
  const numbered = p.mode === "classic" || p.mode === "endless";
  const nextTitle = numbered
    ? "Play level " + playerLevel(save)
    : p.mode === "trail"
      ? "Next trail"
      : daily
        ? "Daily Seed"
        : "Adventure";
  const advance = () =>
    numbered
      ? start(openLevel(playerLevel(save)))
      : p.mode === "trail"
        ? start(
            trails[
              (trails.findIndex((v) => v.key === p.key) + 1) % trails.length
            ],
          )
        : go(daily ? "daily" : "explore");
  const level =
    p.mode === "endless"
      ? "Level " + levelNumber(p) + " · " + p.title
      : p.title;
  const actions: [IconName, string, () => void][] = [
    ["grid", "Level map", () => go("classic")],
    ["hint", "Details", () => details({ p, b })],
  ];
  actions.push(
    ["restart", "Play again", () => start(p)],
    ["sound", "Melody", () => go("symphony")],
    canShare
      ? ["share", "Together", () => go("together")]
      : ["garden", "Garden", () => go("living")],
  );
  const firstCross =
    p.mode === "classic" &&
    save.order.length === 2 &&
    !save.crosses.length &&
    !!save.records["classic/0"] &&
    !!save.records["classic/1"];
  const extra = Number(!!other) + Number(!!milestone) + Number(firstCross);
  const awardHeight = Math.max(
    112,
    Math.min(
      available -
        extra * 54 -
        (mastery ? 495 : 465) -
        (nextUnlock ? 26 : 0) -
        (save.pip ? 28 : 0),
      compact ? 148 : 178,
      w * 0.48,
    ),
  );
  return (
    <View
      style={{
        width: w,
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "space-between",
        gap: compact ? 4 : 6,
        paddingBottom: compact ? 2 : 6,
      }}
    >
      <View style={{ alignItems: "center", gap: 2 }}>
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            minHeight: 34,
            maxWidth: w,
            paddingHorizontal: 40,
            paddingVertical: 5,
          }}
        >
          <Svg
            width="100%"
            height="100%"
            style={{ position: "absolute" }}
            viewBox="0 0 250 40"
            preserveAspectRatio="none"
          >
            <Path
              d="M0 9H39V40H0L11 24ZM250 9H211V40H250L239 24Z"
              fill="#bd4f61"
            />
            <Path d="M23 31L39 40V29ZM227 31L211 40V29Z" fill="#772f55" />
            <Path d="M23 1Q125 -1 227 1V31Q125 28 23 31Z" fill="#ffe09b" />
            <Path d="M23 27Q125 24 227 27V31Q125 28 23 31Z" fill="#f3ae57" />
          </Svg>
          <Text
            style={[
              s.text,
              {
                fontSize: 11.5,
                letterSpacing: 1.6,
                textTransform: "uppercase",
                color: "#673626",
                paddingBottom: 7,
              },
            ]}
          >
            {level} complete
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          style={[
            styles.display,
            { fontSize: Math.min(w * 0.092, compact ? 29 : 35) },
          ]}
        >
          {name(b.seed)}
        </Text>
      </View>
      <View style={{ width: w }}>
        {trophy ? (
          <View style={{alignItems:"center"}}>
            <TrophyReveal trophy={trophy} size={awardHeight} reduced={reduced}/>
          </View>
        ) : <Prize
          power={power}
          seed={b.seed}
          width={w}
          height={awardHeight}
          reduced={reduced}
        />}
        {save.pip && (
          <View
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              top: 0,
              width: w * 0.205,
            }}
          >
            <RoamingCompanion
              id={save.companion}
              reduced={reduced}
              vertical
              size={Math.min(58, w * 0.145)}
            />
          </View>
        )}
      </View>
      <View style={{ alignItems: "center", gap: compact ? 3 : 5, width: "100%" }}>
        {trophy && (
          <>
            <Text style={[styles.copy,{fontSize:15,color:"#154937"}]} accessibilityLiveRegion="polite">
             {goal ? (goalMatches(goal,trophy)?"Goal achieved · ":"Different pattern · ") : ""}
             {trophyTitle(trophy)} · {trophy.counts.join(" → ")}
            </Text>
            <Btn active icon="garden" title="Plant this flower" action={()=>inspect(true)}/>
            {discoveries.length>1&&<Text style={styles.note}>{discoveries.length} {trophy.level===1?"final shapes":"shortest patterns"} to collect on this level</Text>}
            {room&&<TrophyRoom {...{save,set,start,reduced}} initial={trophy} close={()=>inspect(false)}/>}
          </>
        )}
        {save.pip && <VictoryMessage />}
        <View style={[s.row, { gap: 10, flexWrap: "nowrap" }]}>
          <Laurel />
          <Text
            accessibilityLiveRegion="polite"
            style={[
              styles.display,
              { fontSize: compact ? 27 : 32, color: ink, flexShrink: 1 },
            ]}
          >
            {score(p, b.path.length)} points
          </Text>
          <Laurel right />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.copy, { fontSize: 14 }]}>
          {b.path.length} {b.path.length === 1 ? "move" : "moves"} ·{" "}
          {b.path.length === shortest
            ? "Shortest route"
            : "Shortest " + shortest}
          {b.guided ? " · Guided" : ""} · {fusions[fusionIndex(power)]} ({power})
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Puzzle worth ${coinReward.total} Bloom Coins. Balance ${balance.toLocaleString("en-US")}. Open Garden Market`}
          onPress={() => go("market")}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: "#fff8db",
            borderColor: "#c88625",
            borderWidth: 1.4,
            borderRadius: 18,
            paddingHorizontal: 11,
            paddingVertical: 4,
            boxShadow: "0 2px 0 #b87a2444",
            opacity: pressed ? 0.78 : 1,
          })}
        >
          <CoinIcon size={16} />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={[styles.note, { color: "#6c3f0d", fontSize: 12.5, flexShrink: 1 }]}
          >
            +{formatCoins(coinReward.total)} coins
            {coinReward.perfect ? ` · Perfect +${coinReward.perfect}` : ""}
            {coinReward.companionBonus
              ? ` · Buddy +${formatCoins(coinReward.companionBonus)}`
              : ""}
            {` · Bank ${formatCoins(balance)}`}
          </Text>
        </Pressable>
        {nextUnlock && (
          <Pressable
            accessibilityRole="button"
            onPress={() => go("market")}
            style={({ pressed }) => ({
              backgroundColor: "#dff3e2",
              borderRadius: 99,
              borderWidth: 1,
              borderColor: "#2a7d5244",
              paddingHorizontal: 11,
              paddingVertical: 2.5,
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Text style={[styles.note, { color: "#14573b", fontSize: 12, fontWeight: "700" }]}>
              Market · Ready to unlock {nextUnlock.title} ›
            </Text>
          </Pressable>
        )}
      </View>
      <View
        style={{ width: "100%", alignItems: "center", gap: compact ? 6 : 8 }}
      >
        {mastery ? (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="View meadow mastery and discoveries"
            onPress={() => go("discoveries")}
            style={({ pressed }) => ({
              backgroundColor: "#ffffff88",
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#21644226",
              paddingHorizontal: 12,
              paddingVertical: 5,
              alignItems: "center",
              opacity: pressed ? 0.72 : 1,
            })}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.copy, { fontSize: 13.5 }]}>
              {meadow(section)} · {mastery.gold}/10 gold ·{" "}
              {save.order.length < unlock
                ? unlock - save.order.length + " to Secret " + (section + 1)
                : "Secret " + (section + 1) + " open"}{" "}
              ›
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.note, { fontSize: 13 }]}>
            {p.mode === "daily"
              ? planted === 7
                ? "Weekly Bloom unlocked"
                : planted + "/7 planted · Weekly Bloom"
              : p.mode === "secret" || p.mode === "weekly"
                ? "Hybrid added to Treasures"
                : p.title + " saved"}
          </Text>
        )}
        {user && (
          <Text style={[styles.note, { fontSize: 12 }]}>
            {journal.error
              ? "Score pending. Retrying…"
              : journal.items.length
                ? "Syncing score…"
                : "Score recorded"}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nextTitle}
          onPress={advance}
          style={({ pressed }) => [
            styles.advance,
            { minHeight: compact ? 48 : 54 },
            pressed && { transform: [{ translateY: 3 }], boxShadow: "none" },
          ]}
        >
          <Text
            style={[
              s.heading,
              { fontSize: compact ? 20 : 22, flexShrink: 1, fontFamily: "BloomDisplay" },
            ]}
          >
            {nextTitle}
          </Text>
          <Icon icon="next" size={19} />
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          width: "100%",
          paddingTop: 2,
        }}
      >
        {actions.map(([icon, title, action]) => (
          <Pressable
            key={title}
            accessibilityLabel={title}
            accessibilityRole="button"
            onPress={action}
            style={({ pressed }) => ({
              flex: 1,
              gap: 4,
              minHeight: 50,
              alignItems: "center",
              opacity: pressed ? 0.72 : 1,
              transform: [{ translateY: pressed ? 2 : 0 }],
            })}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: "#fffdf4",
                borderWidth: 1.6,
                borderColor: "#74472466",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 3px 0 #56321833, inset 0 2px 0 #ffffff, inset 0 -2px 0 #f3dfad",
              }}
            >
              <Icon icon={icon} color={ink} size={19} />
            </View>
            <Text
              numberOfLines={1}
              style={[styles.note, { color: ink, fontSize: w < 350 ? 10 : 11 }]}
            >
              {title}
            </Text>
          </Pressable>
        ))}
      </View>
      {other && (
        <Btn
          title={
            player.step >= 0
              ? "Stop duet"
              : "Second melody discovered · Play duet"
          }
          icon="sound"
          action={() =>
            player.step >= 0
              ? player.stop()
              : player.perform([b.path, other.path], true)
          }
        />
      )}
      {milestone && (
        <Btn
          title={milestone[1] + " · Visit my garden"}
          icon="garden"
          action={() => go("living")}
        />
      )}
      {firstCross && (
        <Btn
          title="Cross your first two flowers"
          icon="garden"
          action={() => {
            set((prev) => {
              if (
                prev.crosses.length ||
                !prev.records["classic/0"] ||
                !prev.records["classic/1"]
              )
                return prev;
              const seed = mix(
                prev.records["classic/0"].flowers[0].seed,
                prev.records["classic/1"].flowers[0].seed,
              );
              return {
                ...prev,
                crosses: [seed],
                world: {
                  ...prev.world,
                  slots: [
                    seed,
                    ...(prev.world?.slots ?? []).filter((x) => x !== seed),
                  ].slice(0, 5),
                },
              };
            });
            go("living");
          }}
        />
      )}
      {p.mode === "classic" && p.i === 4 && save.order.length === 5 && (
        <Btn
          title="Grow a flower with a friend"
          icon="share"
          action={() => go("together")}
        />
      )}
      {p.mode === "daily" && p.i === day && (
        <>
          <Text style={styles.note}>
            Today’s Bloom · {save.records[p.key].flowers.length} saved solutions
          </Text>
          <DailyCommunity save={save} journal={journal} />
        </>
      )}
    </View>
  );
}
const ink = "#123f35";
const styles = StyleSheet.create({
  display: {
    ...s.heading,
    fontFamily: "BloomDisplay",
    color: ink,
    textShadowColor: "#ffffff88",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 1,
  },
  copy: { ...s.text, color: ink },
  note: { ...s.text, color: "#315646", fontSize: 14 },
  advance: {
    width: "82%",
    maxWidth: 334,
    backgroundColor: "#ffcf58",
    borderRadius: 36,
    borderColor: "#ffea9a",
    borderWidth: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    boxShadow: "0 5px 0 #ce782c, 0 9px 0 #375737",
  },
});
