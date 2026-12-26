import { useSeedDay } from "../../../hooks/useSeedDay";
import { Pager } from "../../../components/Pager";
import { ScoreStats } from "../../../components/ScoreStats";
import React, { useMemo, useState } from "react";
import { Text, Pressable, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Heading, Tile, ui } from "../../../components/layout";
import { SegmentedTabs } from "../../../components/SegmentedTabs";
import { useScreenTab } from "../../../navigation/tabState";
import { Btn, s } from "../../../components/controls";
import { Flower, Icon } from "../../../components/art";
import { Mode, campaign, weekDays } from "../../../content/catalog";
import type { ScreenProps } from "../../../hooks/useGame";
import { request } from "../../../services/remote";
import { Standing } from "../../../progress/score";
import { useScoreSummary } from "../../../hooks/useScoreSummary";
import { scoredRecord } from "../../../progress/summary";

import { goals } from "../../../content/discoveries";

const names: Record<Mode, string> = {
  classic: "Classic",
  daily: "Daily Seed",
  weekly: "Weekly Bloom",
  trail: "Butterfly trails",
  secret: "Secret Garden",
  endless: "Endless",
};
const format = (v: number) => v.toLocaleString("en-US");
export function Scorebook({ save, user, journal, go, start }: ScreenProps) {
  const [mode, select] = useState<Mode | null>(null);
  const [tab, setTab] = useScreenTab<"overview" | "modes">(
    "scorebook",
    "overview",
  );
  const [page, setPage] = useState(0);
  const totals = useScoreSummary(save.records);
  const rankings = useQuery({
    queryKey: ["rankings", user?.name, journal.revision],
    enabled: !!user,
    retry: 1,
    queryFn: () =>
      request<{ top: Standing[]; me: Standing | null }>(
        "leaderboard",
        "GET",
        user?.token,
      ),
  });
  const standing = rankings.data?.me;
  const planted = save.order.length;
  const goal = goals.find(([n]) => n > planted);
  const day = useSeedDay();
  const week =
    day < 0
      ? 0
      : weekDays(Math.floor(day / 7)).filter((p) => save.records[p.key]).length;
  const results = useMemo(
    () =>
      mode && totals
        ? Object.entries(save.records)
            .flatMap(([key, entry]) => {
              const result = scoredRecord(key, entry);
              return result?.mode === mode ? [result] : [];
            })
            .sort((a, b) => a.puzzle.i - b.puzzle.i)
        : [],
    [save.records, mode, totals],
  );
  if (!totals) return <Heading label="Your garden" title="Counting points…" />;
  if (mode) {
    return (
      <>
        <Heading label="Personal bests" title={names[mode]} />
        <Btn icon="back" title="All modes" action={() => select(null)} />
        <Text style={s.text}>
          {format(totals.modes[mode].points)} points · {results.length} solved
        </Text>
        {results
          .slice(page * 10, page * 10 + 10)
          .map(({ key, puzzle: p, points, moves }) => {
            const entry = save.records[key];
            return (
              <Tile
                describe
                key={key}
                title={p.title}
                art={
                  <Flower
                    seed={
                      entry.flowers?.find((f) => f?.path?.length === moves)
                        ?.seed ?? p.i % 8
                    }
                    size={40}
                  />
                }
                note={
                  format(points) +
                  " pts · " +
                  entry.best +
                  (entry.best === 1 ? " move" : " moves") +
                  " · Replay"
                }
                action={() => start(p)}
              />
            );
          })}
        {results.length > 10 && (
          <Pager
            page={page}
            pages={Math.ceil(results.length / 10)}
            turn={setPage}
          />
        )}
      </>
    );
  }
  const queued = journal.items.length;
  const rankNote = !user
    ? "Sign in to compete with other gardens"
    : rankings.isError || rankings.fetchStatus === "paused"
      ? "Live rank unavailable"
      : rankings.isPending
        ? "Checking your rank…"
        : standing
          ? "#" +
            standing.rank +
            " · " +
            format(standing.total) +
            " verified Classic points"
          : "No verified scores yet";
  return (
    <>
      <Heading label="Your garden" title="Score details" />
      <ScoreStats
        stats={[
          ["Classic pts", totals.classic],
          ["Best score", totals.best],
          ["Shortest wins", totals.perfect],
        ]}
      />
      <SegmentedTabs
        active={tab}
        onSelect={setTab}
        items={[
          { key: "overview", label: "Overview", icon: "cup" },
          { key: "modes", label: "By Mode", icon: "star", badge: 6 },
        ]}
      />
      {tab === "overview" && (
        <View style={{ width: "100%", gap: 9 }}>
          <Text style={ui.small}>
            {format(
              Object.values(totals.modes).reduce((sum, m) => sum + m.points, 0),
            )}{" "}
            points across {totals.solved}{" "}
            {totals.solved === 1 ? "puzzle" : "puzzles"}. Each puzzle counts
            once, using your best finish.
          </Text>
          <Tile
            describe
            icon="history"
            title="My score history"
            note={
              user && queued
                ? queued + " pending sync"
                : "Recent finishes, moves and hints"
            }
            action={() => go("history")}
          />
          <Tile
            describe
            icon="cup"
            title="Leaderboard"
            note={rankNote}
            action={() => go("ranking")}
          />
          <Tile
            describe
            icon="garden"
            title={planted + " / " + campaign.length + " Classic flowers"}
            note={
              goal
                ? "Next at " + goal[0] + " planted · " + goal[1]
                : "All discoveries unlocked"
            }
            action={() => go("discoveries")}
          />
          {day >= 0 && (
            <Tile
              describe
              icon="calendar"
              title={"Weekly Bloom · " + week + " / 7"}
              note={
                save.records["daily/" + day]
                  ? "Today’s seed solved"
                  : "Today’s seed is ready"
              }
              action={() => go("daily")}
            />
          )}
        </View>
      )}
      {tab === "modes" && (
        <View style={{ width: "100%", gap: 8 }}>
          {(Object.keys(names) as Mode[]).map((key, i) => {
            const { points, solved, best } = totals.modes[key];
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                disabled={!solved}
                accessibilityState={{ disabled: !solved }}
                style={({ pressed }) => [
                  ui.tile,
                  { gap: 10, opacity: !solved ? 0.65 : pressed ? 0.9 : 1 },
                ]}
                onPress={() => {
                  setPage(0);
                  select(key);
                }}
              >
                <View style={[ui.badge, { backgroundColor: "#eef6e8" }]}>
                  <Flower seed={i} size={30} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={ui.lead}>{names[key]}</Text>
                  <Text style={[ui.small, { textAlign: "left" }]}>
                    {solved
                      ? solved + " solved · Best " + format(best)
                      : "No finishes yet"}
                  </Text>
                </View>
                {solved > 0 ? (
                  <View style={{ alignItems: "flex-end", gap: 2 }}>
                    <View
                      style={{
                        backgroundColor: "#125542",
                        borderRadius: 99,
                        paddingHorizontal: 9,
                        paddingVertical: 3,
                      }}
                    >
                      <Text
                        style={[
                          s.text,
                          {
                            fontSize: 12.5,
                            color: "#ffe58f",
                            fontVariant: ["tabular-nums"],
                          },
                        ]}
                      >
                        {format(points)} pts
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={{ width: 14 }} />
                )}
              </Pressable>
            );
          })}
          <Text style={ui.small}>
            Only Classic points count toward your rank. A shortest solution
            earns 100 points plus 25 per move. Extra moves cost 10 points each.
            Hints are free.
          </Text>
        </View>
      )}
    </>
  );
}
