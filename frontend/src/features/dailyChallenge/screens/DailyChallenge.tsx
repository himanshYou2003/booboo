import { useSeedDay } from "../../../hooks/useSeedDay";
import { Calendar } from "../Calendar";
import { ShareButton } from "../../together/ShareButton";
import { challenge } from "../../together/invite";
import React, { useMemo, useState } from "react";
import { Text, View, Pressable } from "react-native";
import { Puzzle } from "../../../content/catalog";
import { Save } from "../../../progress/game";
import { Flower, Icon } from "../../../components/art";
import { ui } from "../../../components/layout";
import { SegmentedTabs } from "../../../components/SegmentedTabs";
import { useScreenTab } from "../../../navigation/tabState";
import { t } from "../../../components/theme";
import { Btn, s } from "../../../components/controls";
import { dailyWeek } from "../week";

export function DailyChallenge({
  save,
  start,
}: {
  save: Save;
  start: (p: Puzzle) => void;
}) {
  const day = useSeedDay();
  const [view, setView] = useScreenTab<"week" | "calendar">("daily", "week");
  const current = Math.max(0, Math.floor(day / 7));
  const [archive, set] = useState<number | undefined>(() => {
    const p = save.current;
    const selected =
      p.mode === "daily"
        ? Math.floor(p.i / 7)
        : p.mode === "weekly"
          ? p.i
          : current;
    return selected < current ? selected : undefined;
  });
  const week = Math.min(archive ?? current, current);
  const {
    days,
    planted,
    perfect,
    today: seedToday,
    catchUp,
    weekly,
  } = useMemo(
    () => dailyWeek(week, day, save.records),
    [week, day, save.records],
  );
  if (day < 0) return <Text style={s.text}>Starts 1 December 2026</Text>;
  const featured = seedToday ?? catchUp ?? days.find((d) => !d.perfect);

  return (
    <>
      {featured && (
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
              paddingVertical: 10,
              gap: 8,
            }}
          >
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: t.body,
                      fontSize: 10,
                      fontWeight: "700",
                      letterSpacing: 1.1,
                      color: "#ffe58f",
                      textTransform: "uppercase",
                    }}
                  >
                    {featured === seedToday ? "Today’s seed" : featured.seed.title}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                      backgroundColor: "#082d23",
                      borderRadius: 99,
                      borderWidth: 1,
                      borderColor: "#ffe19a44",
                      paddingHorizontal: 7,
                      paddingVertical: 1.5,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 10,
                        fontWeight: "700",
                        color: "#d2f7de",
                      }}
                    >
                      {planted}/7
                    </Text>
                    <Icon icon="star" color={t.gold} size={10} />
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 10,
                        fontWeight: "700",
                        color: "#ffe58f",
                      }}
                    >
                      {perfect}
                    </Text>
                  </View>
                </View>

                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: "BloomDisplay",
                    fontSize: 19,
                    color: "#fffdf6",
                    textAlign: "left",
                  }}
                >
                  {featured.perfect ? "Perfect bloom!" : "Perfect bloom"}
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
                  {featured.perfect
                    ? "Matched shortest route"
                    : `Goal · ${featured.par} ${featured.par === 1 ? "move" : "moves"}`}
                </Text>
              </View>

              <Btn
                title={
                  save.runs[featured.seed.key]?.path.length
                    ? "Continue"
                    : featured.record
                      ? "Replay"
                      : featured === seedToday
                        ? "Play today"
                        : "Play"
                }
                style={{
                  backgroundColor: "#ffce49",
                  borderColor: "#603e22",
                  minHeight: 40,
                  paddingHorizontal: 14,
                }}
                action={() => start(featured.seed)}
              />
            </View>

            <View
              style={{ width: "100%", flexDirection: "row", gap: 4 }}
              accessible={false}
            >
              {days.map(({ seed, record, perfect: pDone }) => (
                <View
                  key={seed.key}
                  style={{
                    flex: 1,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: pDone
                      ? "#ffd24c"
                      : record
                        ? "#63c78d"
                        : "#06231b",
                  }}
                />
              ))}
            </View>

            {(weekly || featured.record) && (
              <View style={[s.row, { width: "100%" }]}>
                {weekly && (
                  <Btn
                    title={
                      save.records[weekly.key]
                        ? "Replay Weekly"
                        : "Weekly Bloom"
                    }
                    active
                    style={{ minHeight: 36, paddingHorizontal: 12 }}
                    action={() => start(weekly)}
                  />
                )}
                {featured.record && (
                  <ShareButton
                    title="Share daily result"
                    caption={
                      "BLOOM · " +
                      featured.seed.title +
                      " · " +
                      featured.record.best +
                      " moves" +
                      (featured.perfect ? " · Perfect!" : "") +
                      " · Grow one with me"
                    }
                    query={challenge(
                      featured.seed,
                      featured.record.flowers.find(
                        (f) => f.path.length === featured.record?.best,
                      ) ?? featured.record.flowers[0],
                    )}
                  />
                )}
              </View>
            )}
          </View>
        </View>
      )}

      <SegmentedTabs
        active={view}
        onSelect={setView}
        items={[
          { key: "week", label: "This Week", icon: "garden" },
          { key: "calendar", label: "Calendar", icon: "calendar" },
        ]}
      />

      {view === "week" ? (
        <View style={{ width: "100%", gap: 9 }}>
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fffdf5",
              borderRadius: 18,
              borderWidth: 1.5,
              borderColor: "#7c4f2a38",
              paddingHorizontal: 10,
              paddingVertical: 7,
            }}
          >
            <Btn
              title="‹"
              access="Earlier week"
              style={{ minHeight: 34, paddingHorizontal: 12 }}
              disabled={!week}
              action={() => set(week - 1)}
            />
            <View style={{ alignItems: "center" }}>
              <Text style={[s.text, { fontWeight: "700", fontSize: 15 }]}>
                Week {week + 1}
              </Text>
              <Text style={[ui.small, { fontSize: 11.5 }]}>
                {perfect === 7
                  ? "Perfect week!"
                  : "New seed daily at 00:00 UTC"}
              </Text>
            </View>
            <View style={[s.row, { gap: 4 }]}>
              {week !== current && (
                <Btn
                  title="Today"
                  style={{ minHeight: 34, paddingHorizontal: 10 }}
                  action={() => set(undefined)}
                />
              )}
              <Btn
                title="›"
                access="Later week"
                style={{ minHeight: 34, paddingHorizontal: 12 }}
                disabled={week >= current}
                action={() =>
                  set(week + 1 === current ? undefined : week + 1)
                }
              />
            </View>
          </View>

          {days.map(({ seed: p, available, record, perfect: pDone, par }) => {
            const bloom = record?.flowers[0];
            const title = (p.i === day ? "Today · " : "") + p.title;
            const status = !available
              ? "Upcoming"
              : record
                ? (pDone ? "Perfect" : "Best") +
                  " · " +
                  record.best +
                  (record.best === 1 ? " move" : " moves")
                : save.runs[p.key]?.path.length
                  ? "In progress"
                  : "Ready";
            return (
              <Pressable
                key={p.key}
                accessibilityRole="button"
                accessibilityLabel={
                  title +
                  ", " +
                  status +
                  (available && !pDone
                    ? ", perfect in " + par + " moves"
                    : "")
                }
                accessibilityState={{ disabled: !available }}
                disabled={!available}
                onPress={() => start(p)}
                style={({ pressed }) => [
                  ui.tile,
                  { paddingVertical: 8, opacity: !available ? 0.55 : pressed ? 0.85 : 1 },
                ]}
              >
                <View
                  style={[
                    ui.badge,
                    { backgroundColor: p.i === day ? t.gold : "#eef6e8" },
                  ]}
                >
                  {bloom ? (
                    <Flower seed={bloom.seed} size={36} />
                  ) : (
                    <Icon icon="garden" color={available ? t.ink : t.muted} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[ui.lead, { color: available ? t.ink : t.muted }]}
                  >
                    {title}
                  </Text>
                  <Text style={[ui.small, { textAlign: "left" }]}>
                    {status}
                    {available && !pDone ? ` · Goal ${par}` : ""}
                  </Text>
                </View>
                {available && (
                  <Icon
                    icon={pDone ? "star" : "next"}
                    size={16}
                    color={pDone ? "#ab6500" : t.ink}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Calendar records={save.records} day={day} start={start} />
      )}
    </>
  );
}
