import React, { useState } from "react";
import { View, Text } from "react-native";
import { Heading, ui, Go, Tile } from "../../../components/layout";
import { Btn, s } from "../../../components/controls";
import { t } from "../../../components/theme";
import { Standing, Result } from "../../../progress/score";
import { request } from "../../../services/remote";
import { Account } from "../../auth/services/session";
import { label } from "../../../engine/puzzle";
import { useQuery } from "@tanstack/react-query";
type Rankings = { top: Standing[]; me: Standing | null };
export function Results({
  user,
  history,
  go,
  items,
  revision,
}: {
  user: Account | null;
  history: boolean;
  go: Go;
  items: Result[];
  revision: number;
}) {
  const [page, turn] = useState(0);
  const ranks = useQuery({
    queryKey: ["rankings", user?.name, revision],
    enabled: !history || !!user,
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
  const data = user
    ? scores.data
    : { items: items.slice(page * 20, page * 20 + 20), total: items.length };
  const error = ranks.isError || (history && scores.isError);
  function refresh() {
    if (!history || user) void ranks.refetch();
    if (history && user) void scores.refetch();
  }
  const me = board?.me;
  return (
    <>
      <Heading
        title={history ? "Score history" : "Leaderboard"}
        label={history ? "Personal journal" : "All players  /  Top 50"}
      />
      {user && items.length > 0 && (
        <Text style={ui.small}>{items.length} finish pending sync</Text>
      )}
      {error ? (
        <>
          <Text style={s.text}>
            Scores unavailable. Check your connection or sign in again.
          </Text>
          <Btn title="Retry" action={refresh} />
        </>
      ) : !board ? (
        <Text style={s.text}>Loading scores…</Text>
      ) : (
        <>
          {(me || history) && (
            <View
              style={[
                ui.line,
                {
                  backgroundColor: t.deep,
                  paddingVertical: 21,
                  borderRadius: 22,
                  justifyContent: "space-evenly",
                  gap: 0,
                },
              ]}
            >
              {[
                ["Rank", me ? "#" + me.rank : "—"],
                ["Classic", me?.total ?? "—"],
                [
                  "High score",
                  me?.best ?? items.reduce((a, b) => Math.max(a, b.score), 0),
                ],
              ].map(([k, v]) => (
                <View key={k}>
                  <Text style={[s.heading, { color: t.gold, fontSize: 24 }]}>
                    {v}
                  </Text>
                  <Text style={[ui.small, { color: t.paper }]}>{k}</Text>
                </View>
              ))}
            </View>
          )}
          {!user && (
            <Tile
              title="Sign in"
              icon="user"
              note="Join the rankings with your next win"
              action={() => go("signin")}
            />
          )}
          {history ? (
            <>
              {data?.items.map((r) => (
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
                  <Text style={s.heading}>{r.score}</Text>
                </View>
              ))}
              {data?.total === 0 && (
                <Text style={s.text}>
                  Complete a puzzle to record your first score.
                </Text>
              )}
              {(data?.total ?? 0) > 20 && (
                <View style={s.row}>
                  <Btn
                    title="Previous"
                    disabled={!page}
                    action={() => turn(page - 1)}
                  />
                  <Text style={s.text}>{page + 1}</Text>
                  <Btn
                    title="Next"
                    disabled={(page + 1) * 20 >= (data?.total ?? 0)}
                    action={() => turn(page + 1)}
                  />
                </View>
              )}
            </>
          ) : (
            <>
              <Text style={ui.small}>
                Only your best score on each Classic level counts. Ties are
                sorted by garden name.
              </Text>
              <Btn
                title="My score history"
                icon="history"
                action={() => go("history")}
              />
              {!board.top.length && (
                <Text style={s.text}>Be the first gardener to join.</Text>
              )}
              {board.top.map((r) => (
                <View
                  key={r.name}
                  style={[
                    ui.line,
                    {
                      padding: 10,
                      borderRadius: 19,
                      backgroundColor:
                        me?.name === r.name
                          ? t.sage
                          : r.rank < 4
                            ? "#f9edce"
                            : "#f3f3e9",
                    },
                  ]}
                >
                  <View
                    style={[
                      ui.badge,
                      {
                        backgroundColor:
                          [t.paper, t.gold, "#d9e3e6", "#edc6a6"][r.rank] ??
                          t.paper,
                      },
                    ]}
                  >
                    <Text style={s.text}>{r.rank}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ui.lead}>
                      {r.name}
                      {me?.name === r.name ? " · You" : ""}
                    </Text>
                    <Text style={[ui.small, { textAlign: "left" }]}>
                      {r.levels} planted
                    </Text>
                  </View>
                  <Text style={[s.heading, { fontSize: 22 }]}>{r.total}</Text>
                </View>
              ))}
            </>
          )}
          <Text style={ui.small}>
            100 points plus 25 per move in a shortest solution. Each extra move
            costs 10 points. Hints are free.
          </Text>
          <Btn icon="restart" title="Refresh" action={refresh} />
        </>
      )}
    </>
  );
}
