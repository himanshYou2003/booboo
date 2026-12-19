import React, { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { Puzzle, puzzle, today, weekDays } from "../../../content/catalog";
import { Save } from "../../../progress/game";
import { Flower, Icon } from "../../../components/art";
import { ui } from "../../../components/layout";
import { t } from "../../../components/theme";
import { Btn, s } from "../../../components/controls";
export function DailyChallenge({
  save,
  start,
}: {
  save: Save;
  start: (p: Puzzle) => void;
}) {
  const day = today();
  const [week, set] = useState(Math.max(0, Math.floor(day / 7)));
  const list = weekDays(week);
  return (
    <>
      <Text style={s.text}>Complete seven days to grow a Weekly Bloom.</Text>
      {day < 0 ? (
        <Text style={s.text}>Starts 1 December 2026</Text>
      ) : (
        <>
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
              disabled={week >= Math.floor(day / 7)}
              action={() => set(week + 1)}
            />
          </View>
          <View style={{ width: "100%" }}>
            {list.map((p) => {
              const bloom = save.records[p.key]?.flowers[0];
              const future = p.i > day;
              const title = (p.i === day ? "Today · " : "") + p.title;
              return (
                <Pressable
                  key={p.key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    title + (bloom ? ", complete" : future ? ", upcoming" : "")
                  }
                  accessibilityState={{ disabled: future }}
                  disabled={future}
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
                      <Icon icon="garden" color={future ? t.muted : t.ink} />
                    )}
                  </View>
                  <Text
                    style={[
                      ui.lead,
                      { flex: 1, color: future ? t.muted : t.ink },
                    ]}
                  >
                    {title}
                  </Text>
                  {future ? (
                    <Text style={ui.small}>Upcoming</Text>
                  ) : (
                    <Icon icon="next" size={16} />
                  )}
                </Pressable>
              );
            })}
          </View>
          <Text style={s.text}>
            {list.filter((p) => save.records[p.key]).length} / 7 daily flowers
          </Text>
          {list.every((p) => save.records[p.key]) && (
            <Btn
              title="Weekly Bloom"
              action={() => start(puzzle("weekly", week))}
            />
          )}
        </>
      )}
    </>
  );
}
