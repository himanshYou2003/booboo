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
  const [calendar, toggle] = useState(false);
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
      <Text style={s.text}>Complete seven days to grow a Weekly Bloom.</Text>
      <Text style={ui.small}>A new puzzle for everyone at 00:00 UTC.</Text>
      <Btn
        title={calendar ? "Show week" : "Monthly garden"}
        action={() => toggle(!calendar)}
      />
      {calendar && <Calendar records={save.records} day={day} start={start} />}
      <View style={s.row}>
        <Btn
          title="‹"
          access="Earlier week"
          disabled={!week}
          action={() => set(week - 1)}
        />
        <Text style={s.text}>Week {week + 1}</Text>
        <Btn
          title="›"
          access="Later week"
          disabled={week >= current}
          action={() => set(week + 1 === current ? undefined : week + 1)}
        />
        {week !== current && (
          <Btn title="Today" action={() => set(undefined)} />
        )}
      </View>
      <View style={{ width: "100%", alignItems: "center", gap: 8 }}>
        <View style={s.row}>
          <Text style={s.text}>{planted} / 7 daily flowers</Text>
          <View style={s.row}>
            <Icon icon="star" color={perfect ? "#ab6500" : t.muted} size={17} />
            <Text style={s.text}>{perfect} perfect</Text>
          </View>
        </View>
        <View
          style={{ width: "100%", flexDirection: "row", gap: 4 }}
          accessible={false}
        >
          {days.map(({ seed, record, perfect }) => (
            <View
              key={seed.key}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: perfect ? t.gold : record ? t.forest : t.sage,
              }}
            />
          ))}
        </View>
        {perfect === 7 && (
          <Text style={s.text}>Perfect week! Seven shortest solutions.</Text>
        )}
        {weekly && (
          <Btn
            title={
              save.records[weekly.key] ? "Replay Weekly Bloom" : "Weekly Bloom"
            }
            active
            action={() => start(weekly)}
          />
        )}
      </View>
      {featured && (
        <View
          style={{
            width: "100%",
            alignItems: "center",
            gap: 6,
            backgroundColor: t.paper,
            padding: 12,
            borderRadius: 20,
          }}
        >
          <Text style={ui.over}>
            {featured === seedToday ? "Today's seed" : featured.seed.title}
          </Text>
          <Text style={[s.heading, { fontSize: 22 }]}>
            {featured.perfect ? "Perfect bloom!" : "Perfect bloom"}
          </Text>
          <Text style={ui.small}>
            {featured.perfect
              ? "You matched the shortest route"
              : "Optional goal · Finish"}{" "}
            in {featured.par} {featured.par === 1 ? "move" : "moves"}.
          </Text>
          <Btn
            title={
              save.runs[featured.seed.key]?.path.length
                ? "Continue seed"
                : featured.record
                  ? "Replay seed"
                  : featured === seedToday
                    ? "Play today"
                    : "Play seed"
            }
            active={!weekly}
            action={() => start(featured.seed)}
          />
        </View>
      )}
      {featured?.record && (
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
      {catchUp && catchUp !== featured && (
        <Btn
          title={"Catch up · " + catchUp.seed.title}
          action={() => start(catchUp.seed)}
        />
      )}
      <Text style={ui.small}>
        Earlier seeds stay open. Play them in any order.
      </Text>
      <View style={{ width: "100%" }}>
        {days.map(({ seed: p, available, record, perfect, par }) => {
          const bloom = record?.flowers[0];
          const title = (p.i === day ? "Today · " : "") + p.title;
          const status = !available
            ? "Upcoming"
            : record
              ? (perfect ? "Perfect" : "Best") +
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
                (available && !perfect ? ", perfect in " + par + " moves" : "")
              }
              accessibilityState={{ disabled: !available }}
              disabled={!available}
              onPress={() => start(p)}
              style={({ pressed }) => [
                ui.tile,
                { paddingVertical: 7, opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <View
                style={[
                  ui.badge,
                  { backgroundColor: p.i === day ? t.gold : "transparent" },
                ]}
              >
                {bloom ? (
                  <Flower seed={bloom.seed} size={38} />
                ) : (
                  <Icon icon="garden" color={available ? t.ink : t.muted} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[ui.lead, { color: available ? t.ink : t.muted }]}>
                  {title}
                </Text>
                <Text style={[ui.small, { textAlign: "left" }]}>
                  {status}
                  {available && !perfect ? " · Goal " + par : ""}
                </Text>
              </View>
              {available && (
                <Icon
                  icon={perfect ? "star" : "next"}
                  color={perfect ? "#ab6500" : t.ink}
                  size={16}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
