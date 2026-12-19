import React, { useState } from "react";
import { Text, View } from "react-native";
import { Puzzle, puzzle, today, weekDays } from "../../../content/catalog";
import { Save } from "../../../progress/game";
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
          {list.map((p) => (
            <Btn
              key={p.key}
              title={(p.i === day ? "Today · " : "") + p.title}
              disabled={p.i > day}
              active={!!save.records[p.key]}
              action={() => start(p)}
            />
          ))}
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
