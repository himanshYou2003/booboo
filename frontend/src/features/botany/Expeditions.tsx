import { useSeedDay } from "../../hooks/useSeedDay";
import React from "react";
import { Text, View } from "react-native";
import { Btn, s } from "../../components/controls";
import { ui } from "../../components/layout";
import { Flower, name } from "../../components/art";
import { Pager } from "../../components/Pager";
import type { ScreenProps } from "../../hooks/useGame";
import { expedition, plantPrize } from "./weeklyGoals";
export function Expeditions({
  save,
  set,
  go,
}: Pick<ScreenProps, "save" | "set" | "go">) {
  const day = useSeedDay();
  const latest = Math.floor(day / 7);
  const [offset, turn] = React.useState(0);
  const [swap, rotate] = React.useState(0);
  if (latest < 0) return null;
  const week = Math.max(0, latest - offset);
  const tasks = expedition(save, week, day);
  const visible = [...tasks.slice(swap), ...tasks.slice(0, swap)].slice(0, 3);
  return (
    <>
      <Text style={ui.title}>Weekly collection · Week {week + 1}</Text>
      <Text style={ui.small}>
        Four varieties each week. Browse earlier weeks anytime. The collection
        repeats after 16 weeks.
      </Text>
      {latest > 0 && <Pager page={offset} pages={latest + 1} turn={turn} />}
      {visible.map(({ goal, done, seed, owned }) => (
        <View key={seed} style={ui.line}>
          <Flower size={40} seed={seed} layer />
          <View style={{ flex: 1 }}>
            <Text style={ui.lead}>{name(seed)}</Text>
            <Text style={ui.small}>{goal}</Text>
          </View>
          <Btn
            title={owned ? "Replant" : done ? "Claim" : "Daily Seed"}
            action={() =>
              owned || done ? set((v) => plantPrize(v, seed)) : go("daily")
            }
          />
        </View>
      ))}
      <View style={s.row}>
        <Btn title="Rotate goals" action={() => rotate((swap + 1) % 4)} />
      </View>
    </>
  );
}
