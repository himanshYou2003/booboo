import React from "react";
import { View, Text } from "react-native";

import { Btn, s } from "../../../components/controls";
import { Flower, name } from "../../../components/art";
import { Heading, ui } from "../../../components/layout";
import { label, solver } from "../../../engine/puzzle";
import { trails } from "../../../content/catalog";
import {
  levelNumber,
  playerLevel,
  openLevel,
  lastLevel,
} from "../../levelMap/utils/trail";
import { score } from "../../../progress/score";
import type { ScreenProps } from "../../../hooks/useGame";
export function WinScreen({
  save,
  user,
  go,
  start,
  details,
  journal,
}: Pick<
  ScreenProps,
  "save" | "user" | "go" | "start" | "details" | "journal"
>) {
  const p = save.current;
  const b = save.records[p.key]?.flowers[0];
  if (!b) return null;
  return (
    <>
      <Heading
        title={name(b.seed)}
        label={
          (p.mode === "endless"
            ? "Level " + levelNumber(p) + " · " + p.title
            : p.title) + " complete"
        }
      />
      <Flower seed={b.seed} size={125} layer />
      <Text style={s.heading}>{score(p, b.path.length)} points</Text>
      <Text style={s.text}>
        {b.path.length} {b.path.length === 1 ? "move" : "moves"} ·{" "}
        {b.path.length === solver(p.target)(p.board).cost
          ? "Shortest route"
          : "Shortest " + solver(p.target)(p.board).cost}
        {b.guided ? " · Guided" : ""}
      </Text>
      <Text style={ui.small}>{b.path.map(label).join(" → ")}</Text>
      <Text style={s.text}>
        {p.mode === "classic"
          ? save.order.length +
            " planted · " +
            (save.order.length < 5
              ? 5 - save.order.length + " more to Secret Garden"
              : "Secret Garden unlocked")
          : p.mode === "secret" || p.mode === "weekly"
            ? "Hybrid added to Treasures"
            : p.title + " saved"}
      </Text>
      {user && (
        <Text style={ui.small}>
          {journal.error
            ? "Score pending. Retrying…"
            : journal.items.length
              ? "Syncing score…"
              : "Score recorded"}
        </Text>
      )}
      <Btn
        active
        style={ui.full}
        title={
          p.mode === "classic"
            ? "Next level"
            : p.mode === "endless"
              ? "Next puzzle"
              : p.mode === "trail"
                ? "Next trail"
                : "Explore"
        }
        action={() =>
          p.mode === "classic"
            ? start(openLevel(playerLevel(save)))
            : p.mode === "endless"
              ? start(openLevel(Math.min(lastLevel, levelNumber(p) + 1)))
              : p.mode === "trail"
                ? start(
                    trails[
                      (trails.findIndex((v) => v.key === p.key) + 1) %
                        trails.length
                    ],
                  )
                : go("explore")
        }
      />
      <View style={s.row}>
        <Btn icon="garden" title="My garden" action={() => go("garden")} />
        <Btn title="Details" action={() => details({ p, b })} />
        {(p.mode === "classic" || p.mode === "endless") && (
          <Btn icon="grid" title="Level map" action={() => go("classic")} />
        )}
        <Btn title="Play again" action={() => start(p)} />
        <Btn title="Top 50" icon="cup" action={() => go("ranking")} />
      </View>
    </>
  );
}
