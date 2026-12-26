import React from "react";
import { Text, View } from "react-native";
import { Btn, s } from "../../components/controls";
import { campaign } from "../../content/catalog";
import { goalKey, type Goal } from "../../engine/trophies";
import type { ScreenProps } from "../../hooks/useGame";
import { canPlay } from "../../progress/levels";
export type Actions = Pick<ScreenProps, "save" | "set" | "start">;
export function ChallengeButton({
  goal,
  save,
  set,
  start,
}: Actions & { goal: Goal }) {
  const p = campaign[goal.level - 1];
  if (!p) return null;
  const allowed = canPlay(save, p);
  const goals = save.world?.trophyGoals ?? [];
  const saved = goals.some((g) => goalKey(g) === goalKey(goal));
  const full = !saved && goals.length >= 25;
  function store(remove = false) {
    set((prev) => {
      const others = (prev.world?.trophyGoals ?? []).filter(
        (g) => goalKey(g) !== goalKey(goal),
      );
      if (!remove && others.length >= 25) return prev;
      return {
        ...prev,
        world: {
          ...prev.world,
          trophyGoals: remove ? others : [goal, ...others],
        },
      };
    });
  }
  return (
    <View style={{ gap: 6, alignItems: "center" }}>
      {full && (
        <Text style={s.text}>
          Your 25 goals are full. Remove one in My garden.
        </Text>
      )}
      {allowed && (
        <Btn
          active
          disabled={full}
          title={
            save.runs[p.key]?.path.length
              ? "Resume level " + goal.level
              : "Grow this pattern"
          }
          action={() => {
            store();
            start(p);
          }}
        />
      )}
      <Btn
        disabled={full}
        title={
          saved
            ? "Remove goal"
            : allowed
              ? "Save goal"
              : "Save for level " + goal.level
        }
        action={() => store(saved)}
      />
    </View>
  );
}
