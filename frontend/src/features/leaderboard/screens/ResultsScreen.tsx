import { ScoreStats } from "../../../components/ScoreStats";
import React, { useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Heading, ui, Go, Tile } from "../../../components/layout";
import { Pager } from "../../../components/Pager";
import { Btn, s } from "../../../components/controls";
import { GardenCup } from "../components/GardenCup";
import { Standings } from "../components/Standings";
import { Icon } from "../../../components/art";
import { t } from "../../../components/theme";
import { Standing, Result } from "../../../progress/score";
import type { Save } from "../../../progress/game";
import { useScoreSummary } from "../../../hooks/useScoreSummary";
import { request } from "../../../services/remote";
import { Account } from "../../auth/services/session";
import { label } from "../../../engine/puzzle";
import { useQuery } from "@tanstack/react-query";
type Rankings = { top: Standing[]; me: Standing | null };
const RECENT_HISTORY_LIMIT = 50;

export function Results({
  user,
  save,
  history,
  go,
  items,
  revision,
}: {
  user: Account | null;
  save: Save;
  history: boolean;
  go: Go;
  items: Result[];
  revision: number;
}) {
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const summary = useScoreSummary(save.records);
  const ranks = useQuery({
    queryKey: ["rankings", user?.name, revision],
    enabled: !history || !!user,
    retry: history ? 3 : 1,
    queryFn: () => request<Rankings>("leaderboard", "GET", user?.token),
  });
  const scores = useQuery({
    queryKey: ["history", user?.name, revision, page],
    enabled: history && !!user,
    queryFn: () =>
      request<{ items: Result[]; total: number }>(
        "me/history?page=" + page,
        "GET",
        user!.token,
      ),
  });
  const board = history && !user ? { top: [], me: null } : ranks.data;
  const recentItems = items.slice(0, RECENT_HISTORY_LIMIT);
  const data = user
    ? scores.data
      ? {
          items: scores.data.items,
          total: Math.min(RECENT_HISTORY_LIMIT, scores.data.total),
        }
      : undefined
    : {
        items: recentItems.slice(page * pageSize, (page + 1) * pageSize),
        total: recentItems.length,
      };
  const error = history
    ? !!user && (ranks.isError || scores.isError)
    : ranks.isError;
  function refresh() {
    if (!history || user) void ranks.refetch();
    if (history && user) void scores.refetch();
  }
  const me = board?.me;
  const localBest = Math.max(
    summary?.best ?? 0,
    items.reduce((a, b) => Math.max(a, b.score), 0),
  );

  const stats = (
    <ScoreStats
      stats={[
        ["Rank", me?.rank, "#"],
        ["Classic pts", me?.total ?? summary?.classic],
        ["High score", me?.best ?? localBest],
      ]}
    />
  );
  const sync =
    user && items.length > 0 ? (
      <Text style={ui.small}>
        {items.length} {items.length === 1 ? "finish" : "finishes"} pending sync
      </Text>
    ) : null;
  const rules = (
    <Text style={ui.small}>
      100 points plus 25 per move in a shortest solution. Each extra move costs
      10 points. Hints are free.
    </Text>
  );
  const signin = !user && (
    <Tile
      title="Sign in"
      icon="user"
      note="Sync your wins and join the rankings"
      action={() => go("signin")}
    />
  );
  if (history) {
    const pages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));
    return (
      <>
        <Heading
          title="Score history"
          label={
            data?.total
              ? `Recent ${data.total} ${data.total === 1 ? "finish" : "finishes"}`
              : "Recent finishes"
          }
        />
        {sync}
        {error ? (
          <>
            <Text style={s.text}>
              Scores unavailable. Check your connection or sign in again.
            </Text>
            <Btn title="Retry" action={refresh} />
          </>
        ) : !board || !data ? (
          <Text style={s.text}>Loading scores…</Text>
        ) : (
          <>
            {stats}
            {signin}
            {pages > 1 && <Pager page={page} pages={pages} turn={setPage} />}
            {data.items.map((r) => (
              <View key={r.id} style={ui.tile}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.lead}>
                    {r.title}
                    {r.key.startsWith("trail") ? " · Trail" : ""}
                  </Text>
                  <Text style={[ui.small, { textAlign: "left" }]}>
                    {new Date(r.at).toLocaleString()}
                    {r.guided ? " · Guided" : ""}
                  </Text>
                  <Text style={[ui.small, { textAlign: "left" }]}>
                    {r.path.map(label).join(" → ")}
                  </Text>
                </View>
                <Text style={[s.heading, { maxWidth: "42%", fontSize: 21 }]}>
                  {r.score.toLocaleString("en-US")}
                </Text>
              </View>
            ))}
            {pages > 1 && <Pager page={page} pages={pages} turn={setPage} />}
            {data.total === 0 && (
              <Text style={s.text}>
                Complete a puzzle to record your first score.
              </Text>
            )}
            {rules}
            <Btn icon="restart" title="Refresh" action={refresh} />
          </>
        )}
      </>
    );
  }
  const populated = !!board?.top.length;
  const compact = height < 740;
  const paused = ranks.fetchStatus === "paused";
  const pending = !board && !paused && ranks.isPending;
  const failed = error || paused;
  return (
    <View
      style={{
        flexGrow: 1,
        alignItems: "center",
        gap: compact ? 10 : populated ? 14 : 23,
        paddingTop: compact ? 4 : populated ? 12 : 25,
        paddingBottom: 16,
      }}
    >
      <View style={{ alignItems: "center", gap: 4 }}>
        <Text
          accessibilityRole="header"
          style={[
            s.heading,
            {
              fontFamily: "BloomDisplay",
              fontSize: Math.min(width * 0.095, 40),
            },
          ]}
        >
          Leaderboard
        </Text>
        <View style={s.row}>
          <View style={styles.line} />
          <Text style={ui.over}>Top 50 · Classic</Text>
          <View style={styles.line} />
        </View>
      </View>
      <GardenCup
        width={Math.min(width - 36, populated ? 175 : compact ? 258 : 340)}
      />
      {sync}
      {!populated && (
        <View
          style={{
            alignItems: "center",
            gap: compact ? 9 : 15,
            width: "100%",
            paddingHorizontal: 12,
          }}
        >
          {pending ? (
            <>
              <ActivityIndicator color={t.ink} />
              <Text accessibilityLiveRegion="polite" style={s.text}>
                Loading scores…
              </Text>
            </>
          ) : (
            <>
              <Text
                accessibilityLiveRegion="polite"
                style={[s.heading, { fontSize: compact ? 23 : 27 }]}
              >
                {failed ? "Scores unavailable" : "Be the first to bloom"}
              </Text>
              <Text style={[s.text, { maxWidth: 290, lineHeight: 22 }]}>
                {failed
                  ? paused
                    ? "Reconnect to load the latest rankings."
                    : "Check your connection and try again."
                  : user
                    ? "Finish a Classic level to earn your first points."
                    : "Sign in and finish a Classic level to join the rankings."}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={ranks.isFetching}
                onPress={
                  failed ? refresh : () => go(user ? "classic" : "signin")
                }
                style={({ pressed }) => [
                  styles.primary,
                  pressed && { transform: [{ translateY: 3 }] },
                ]}
              >
                <Icon icon={failed ? "restart" : user ? "play" : "user"} />
                <Text style={[s.heading, { fontSize: 21, flexShrink: 1 }]}>
                  {failed
                    ? ranks.isFetching
                      ? "Retrying…"
                      : "Retry"
                    : user
                      ? "Level map"
                      : "Sign in"}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      )}
      {populated && board && (
        <>
          {me && stats}
          {failed && (
            <>
              <Text accessibilityLiveRegion="polite" style={s.text}>
                Showing the last available scores.
              </Text>
              <Btn
                title={ranks.isFetching ? "Retrying…" : "Retry"}
                action={refresh}
                disabled={ranks.isFetching}
              />
            </>
          )}
          <View style={{ width: "100%", paddingHorizontal: 8 }}>
            <View
              style={[
                ui.line,
                { justifyContent: "space-between", paddingVertical: 7 },
              ]}
            >
              <Text style={ui.over}>Rank · Player</Text>
              <Text style={ui.over}>Points</Text>
            </View>
            <Standings top={board.top} me={board.me} />
          </View>
          {signin}
        </>
      )}
      <View style={[s.row, { gap: 18 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="My score history"
          onPress={() => go("history")}
          style={[s.row, { minHeight: 46 }]}
        >
          <Icon icon="history" size={19} />
          <Text style={s.text}>My score history</Text>
          <Icon icon="next" size={15} />
        </Pressable>
        {failed && !populated && !user && (
          <Pressable
            accessibilityRole="button"
            onPress={() => go("signin")}
            style={[s.row, { minHeight: 46 }]}
          >
            <Icon icon="user" size={18} />
            <Text style={s.text}>Sign in</Text>
          </Pressable>
        )}
      </View>
      {!failed && !pending && (
        <>
          <Text style={ui.small}>
            Only your best score on each Classic level counts. Ties are sorted
            by garden name.
          </Text>
          {populated && rules}
          <Btn
            icon="restart"
            title={ranks.isFetching ? "Refreshing…" : "Refresh"}
            disabled={ranks.isFetching}
            action={refresh}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { width: 38, height: 1, backgroundColor: "#52836d80" },
  primary: {
    marginVertical: 6,
    width: "76%",
    maxWidth: 264,
    minHeight: 54,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#fff0ab",
    backgroundColor: "#ffce4d",
    boxShadow: "0 4px 0 #c67922, 0 7px 0 #355f3f",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
});
