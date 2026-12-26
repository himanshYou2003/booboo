import React, { useMemo, useState } from "react";
import { Text, View, Pressable } from "react-native";
import { Btn, s } from "../../components/controls";
import { Flower, Icon } from "../../components/art";
import { ui } from "../../components/layout";
import { t } from "../../components/theme";
import { puzzle, type Puzzle } from "../../content/catalog";
import { solver } from "../../engine/puzzle";
import type { Save } from "../../progress/game";
import { worlds } from "../living/landscape";

const epoch = Date.UTC(2026, 11, 1);
const dayMs = 86400000;

function computeStreak(records: Save["records"], day: number): number {
  let streak = 0;
  let cursor = records["daily/" + day] ? day : day - 1;
  while (cursor >= 0 && records["daily/" + cursor]) {
    streak++;
    cursor--;
  }
  return streak;
}

export function Calendar({
  records,
  day,
  start,
}: {
  records: Save["records"];
  day: number;
  start: (p: Puzzle) => void;
}) {
  const [offset, turn] = useState(0);
  const [picked, setPicked] = useState<number>(day);

  const now = new Date(epoch + day * dayMs);
  const first = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1),
  );
  const firstDay = (first.getTime() - epoch) / dayMs;
  const leading = (first.getUTCDay() + 6) % 7;
  const totalDays = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const title = first.toLocaleString("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
  const week = Math.floor(day / 7);

  const monthData = useMemo(() => {
    const entries = Array.from({ length: totalDays }, (_, j) => {
      const idx = firstDay + j;
      const p = puzzle("daily", idx);
      const locked = idx > day;
      const record = !locked ? records[p.key] : undefined;
      const flower = record?.flowers[0];
      const par = record ? solver()(p.board).cost : undefined;
      const perfect = !!record && record.best === par;
      return { dayNum: j + 1, idx, p, locked, record, flower, par, perfect };
    });
    const available = entries.filter((e) => !e.locked);
    const solved = available.filter((e) => !!e.record).length;
    const perfectCount = available.filter((e) => e.perfect).length;
    const nextUnplayed = [...available].reverse().find((e) => !e.record);
    return {
      entries,
      availableCount: available.length,
      solved,
      perfectCount,
      nextUnplayed,
    };
  }, [firstDay, totalDays, day, records]);

  const streak = useMemo(() => computeStreak(records, day), [records, day]);
  const monthPct = monthData.availableCount
    ? Math.round((monthData.solved / monthData.availableCount) * 100)
    : 0;

  const activeEntry =
    monthData.entries.find((e) => e.idx === picked && !e.locked) ??
    monthData.entries.find((e) => e.idx === day) ??
    [...monthData.entries].reverse().find((e) => !e.locked);

  const activePar = useMemo(() => {
    if (!activeEntry) return undefined;
    return activeEntry.par ?? solver()(activeEntry.p.board).cost;
  }, [activeEntry]);

  return (
    <View style={{ width: "100%", alignItems: "center", gap: 11, paddingTop: 2 }}>
      {/* Month Header */}
      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          disabled={firstDay <= 0}
          onPress={() => turn(offset - 1)}
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: "#fffdf4",
            borderWidth: 1.6,
            borderColor: "#744724",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 3px 0 #563218, inset 0 2px 0 #ffffff",
            opacity: firstDay <= 0 ? 0.4 : pressed ? 0.78 : 1,
          })}
        >
          <Icon icon="back" size={14} color="#254d3c" />
        </Pressable>

        <View style={{ alignItems: "center", flex: 1 }}>
          <Text
            style={{
              fontFamily: "BloomDisplay",
              fontSize: 22,
              color: t.ink,
              textAlign: "center",
            }}
          >
            {title}
          </Text>
          <Text style={[ui.small, { fontSize: 11.5 }]}>
            {worlds[week % 8][0]}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {offset < 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Jump to current month"
              onPress={() => {
                turn(0);
                setPicked(day);
              }}
              style={({ pressed }) => ({
                paddingHorizontal: 9,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#125542",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: t.body,
                  fontSize: 11,
                  fontWeight: "700",
                  color: "#fff7d6",
                }}
              >
                Today
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            disabled={offset >= 0}
            onPress={() => turn(offset + 1)}
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "#fffdf4",
              borderWidth: 1.6,
              borderColor: "#744724",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 3px 0 #563218, inset 0 2px 0 #ffffff",
              opacity: offset >= 0 ? 0.4 : pressed ? 0.78 : 1,
            })}
          >
            <Icon icon="next" size={14} color="#254d3c" />
          </Pressable>
        </View>
      </View>

      {/* Monthly Telemetry Strip */}
      <View style={{ width: "100%", gap: 6 }}>
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#ffffff80",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#25573624",
              paddingVertical: 5,
              paddingHorizontal: 6,
            }}
          >
            <Icon icon="garden" size={13} color="#125542" />
            <Text style={{ fontFamily: t.body, fontSize: 12, fontWeight: "700", color: t.ink }}>
              {monthData.solved}/{monthData.availableCount}
            </Text>
          </View>

          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#fff6d699",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#c8862540",
              paddingVertical: 5,
              paddingHorizontal: 6,
            }}
          >
            <Icon icon="star" size={13} color="#c77d12" />
            <Text style={{ fontFamily: t.body, fontSize: 12, fontWeight: "700", color: "#6c3f0d" }}>
              {monthData.perfectCount} gold
            </Text>
          </View>

          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#e3f4e6aa",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#1d6b5233",
              paddingVertical: 5,
              paddingHorizontal: 6,
            }}
          >
            <Icon icon="cup" size={13} color="#125542" />
            <Text style={{ fontFamily: t.body, fontSize: 12, fontWeight: "700", color: "#125542" }}>
              {streak}d streak
            </Text>
          </View>
        </View>

        <View
          style={{
            width: "100%",
            height: 6,
            borderRadius: 99,
            backgroundColor: "#21644222",
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${monthPct}%`,
              height: "100%",
              borderRadius: 99,
              backgroundColor: monthPct === 100 ? "#d68c1e" : "#1a6b4f",
            }}
          />
        </View>
      </View>

      {/* Open-Meadow Calendar Grid */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          width: "100%",
          rowGap: 5,
        }}
      >
        {["M", "T", "W", "T", "F", "S", "S"].map((v, i) => (
          <Text
            key={i}
            style={{
              width: "14.28%",
              textAlign: "center",
              fontFamily: t.body,
              fontSize: 11,
              fontWeight: "800",
              color: "#3d6352",
              paddingBottom: 3,
            }}
          >
            {v}
          </Text>
        ))}

        {Array.from({ length: leading }, (_, i) => (
          <View key={`pad-${i}`} style={{ width: "14.28%" }} />
        ))}

        {monthData.entries.map((entry) => {
          const isToday = entry.idx === day;
          const isSelected = activeEntry?.idx === entry.idx;
          return (
            <View
              key={entry.idx}
              style={{
                width: "14.28%",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Pressable
                disabled={entry.locked}
                accessibilityRole="button"
                accessibilityLabel={
                  "Calendar " +
                  entry.p.title +
                  (entry.flower ? ", planted" : "")
                }
                accessibilityState={{ selected: isSelected, disabled: entry.locked }}
                onPress={() => {
                  if (isSelected) start(entry.p);
                  else setPicked(entry.idx);
                }}
                style={({ pressed }) => ({
                  width: 40,
                  height: 40,
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  opacity: entry.locked ? 0.34 : pressed ? 0.75 : 1,
                  backgroundColor: entry.locked
                    ? "transparent"
                    : entry.perfect
                      ? "#fff2b8"
                      : entry.flower
                        ? "#dff4e2"
                        : isToday
                          ? "#ffce49"
                          : "#ffffff78",
                  borderWidth: isSelected ? 2.2 : entry.locked ? 0 : 1.2,
                  borderColor: isSelected
                    ? "#125542"
                    : entry.perfect
                      ? "#c88625"
                      : isToday
                        ? "#7a4a12"
                        : "#25573628",
                  boxShadow:
                    isToday && !entry.flower
                      ? "0 2px 0 #7a4a1255"
                      : undefined,
                })}
              >
                {entry.flower ? (
                  <Flower seed={entry.flower.seed} size={30} />
                ) : (
                  <Text
                    style={[
                      s.text,
                      {
                        fontSize: 13.5,
                        fontWeight: isToday || isSelected ? "800" : "600",
                        color: isToday ? "#522d0c" : t.ink,
                      },
                    ]}
                  >
                    {entry.dayNum}
                  </Text>
                )}
                {entry.perfect && (
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      top: -3,
                      right: -3,
                      width: 13,
                      height: 13,
                      borderRadius: 7,
                      backgroundColor: "#ffd24c",
                      borderWidth: 1,
                      borderColor: "#7a4a12",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon icon="star" size={8} color="#6b3b0e" />
                  </View>
                )}
              </Pressable>
            </View>
          );
        })}
      </View>

      {/* Selected Day Quick-Play Bar */}
      {activeEntry && (
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            backgroundColor: "#114f3d",
            borderRadius: 18,
            borderWidth: 1.6,
            borderColor: "#543115",
            paddingHorizontal: 12,
            paddingVertical: 9,
            boxShadow: "0 3px 0 #4a2a12",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9, flex: 1 }}>
            {activeEntry.flower ? (
              <Flower seed={activeEntry.flower.seed} size={32} />
            ) : (
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#082d23",
                  borderWidth: 1,
                  borderColor: "#ffe19a55",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon icon="calendar" size={15} color="#ffe58f" />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: t.body,
                  fontSize: 13.5,
                  fontWeight: "700",
                  color: "#fffdf6",
                }}
              >
                {activeEntry.idx === day ? "Today · " : ""}
                {activeEntry.p.title}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: t.body,
                  fontSize: 11.5,
                  color: activeEntry.perfect ? "#ffe58f" : "#bce8d1",
                }}
              >
                {activeEntry.record
                  ? `${activeEntry.perfect ? "★ Perfect · " : ""}${activeEntry.record.best} moves`
                  : `Ready · Goal ${activePar ?? "—"} moves`}
              </Text>
            </View>
          </View>

          <Btn
            title={activeEntry.record ? "Replay" : "Play"}
            style={{
              backgroundColor: "#ffce49",
              borderColor: "#603e22",
              minHeight: 36,
              paddingHorizontal: 14,
            }}
            action={() => start(activeEntry.p)}
          />
        </View>
      )}

      {monthData.nextUnplayed &&
        monthData.nextUnplayed.idx !== activeEntry?.idx && (
          <Btn
            title={`Jump to unplayed · ${monthData.nextUnplayed.p.title}`}
            style={{ minHeight: 38 }}
            action={() => start(monthData.nextUnplayed!.p)}
          />
        )}
    </View>
  );
}
