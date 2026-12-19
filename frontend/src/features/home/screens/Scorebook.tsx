import React, { useMemo, useState } from "react";
import { Text, Pressable, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Heading, Tile, ui } from "../../../components/layout";
import { Btn, s } from "../../../components/controls";
import { Flower, Icon } from "../../../components/art";
import { Mode, campaign, today, weekDays } from "../../../content/catalog";
import type { ScreenProps } from "../../../hooks/useGame";
import { request } from "../../../services/remote";
import { Standing } from "../../../progress/score";
import { summarize, scoredRecord } from "../../../progress/summary";

import { goals } from "../../achievements/screens/Discoveries";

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
  const [page, setPage] = useState(0);
  const totals = useMemo(() => summarize(save.records), [save.records]);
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
  const day = today();
  const week =
    day < 0
      ? 0
      : weekDays(Math.floor(day / 7)).filter((p) => save.records[p.key]).length;
  const results = useMemo(
    () =>
      mode
        ? Object.entries(save.records)
            .flatMap(([key, entry]) => {
              const result = scoredRecord(key, entry);
              return result?.mode === mode ? [result] : [];
            })
            .sort((a, b) => a.puzzle.i - b.puzzle.i)
        : [],
    [save.records, mode],
  );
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
          <View style={s.row}>
            <Btn
              title="Previous"
              disabled={!page}
              action={() => setPage(page - 1)}
            />
            <Text style={s.text}>
              {page + 1} / {Math.ceil(results.length / 10)}
            </Text>
            <Btn
              title="Next"
              disabled={(page + 1) * 10 >= results.length}
              action={() => setPage(page + 1)}
            />
          </View>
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
      <View style={[s.row, { width: "100%", justifyContent: "space-evenly" }]}>
        {[
          [totals.classic, "Classic pts"],
          [totals.best, "Best score"],
          [totals.perfect, "Shortest wins"],
        ].map(([value, title]) => (
          <View key={title}>
            <Text style={[s.heading, { fontSize: 23 }]}>
              {format(Number(value))}
            </Text>
            <Text style={[ui.small, { fontSize: 13 }]}>{title}</Text>
          </View>
        ))}
      </View>
      <Text style={ui.small}>
        {format(
          Object.values(totals.modes).reduce((sum, m) => sum + m.points, 0),
        )}{" "}
        points across {totals.solved}{" "}
        {totals.solved === 1 ? "puzzle" : "puzzles"}. Each puzzle counts once,
        using your best finish.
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
      <Text style={ui.over}>Personal bests by mode</Text>
      <View style={{ width: "100%" }}>
        {(Object.keys(names) as Mode[]).map((key, i) => {
          const { points, solved, best } = totals.modes[key];
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              disabled={!solved}
              accessibilityState={{ disabled: !solved }}
              style={[ui.tile, { gap: 9 }]}
              onPress={() => {
                setPage(0);
                select(key);
              }}
            >
              <Flower seed={i} size={31} />
              <View style={{ flex: 1 }}>
                <Text style={ui.lead}>{names[key]}</Text>
                <Text style={[ui.small, { textAlign: "left" }]}>
                  {solved
                    ? solved + " solved · Best " + format(best)
                    : "No finishes yet"}
                </Text>
              </View>
              <Text style={[s.heading, { fontSize: 18 }]}>
                {solved ? format(points) + " pts" : "—"}
              </Text>
              {solved > 0 ? (
                <Icon icon="next" size={14} />
              ) : (
                <View style={{ width: 14 }} />
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={ui.small}>
        Only Classic points count toward your rank. A shortest solution earns
        100 points plus 25 per move. Extra moves cost 10 points each. Hints are
        free.
      </Text>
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
    </>
  );
}
