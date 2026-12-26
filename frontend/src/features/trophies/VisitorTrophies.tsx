import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { name } from "../../components/art";
import { Btn, s } from "../../components/controls";
import { ui } from "../../components/layout";
import { t } from "../../components/theme";
import type { CompanionId } from "../../content/companions";
import { seasonFor } from "../../content/season";
import { cells, label, points, x, y } from "../../engine/puzzle";
import {
  album,
  displaySet,
  goalFor,
  goalMatches,
  pinned,
  trophyFor,
  type Trophy,
} from "../../engine/trophies";
import type { ScreenProps } from "../../hooks/useGame";
import { initial, type Save } from "../../progress/game";
import { canPlay, openLevel } from "../../progress/levels";
import type { World } from "../../progress/world";
import { GardenScene } from "../living/GardenScene";
import { worlds } from "../living/landscape";
import { trophyTitle } from "./collections";
import { ChallengeButton } from "./ChallengeButton";
import { TrophyFlower } from "./TrophyFlower";

type PublicGarden = Pick<
  World,
  | "slots"
  | "season"
  | "weather"
  | "decor"
  | "props"
  | "accessory"
  | "marketAccessory"
  | "stages"
  | "rewards"
  | "dusk"
  | "peak"
> & {
  name: string;
  planted: number;
  companion?: CompanionId;
  trophies?: Trophy[];
};
export type Gallery = { gardens: PublicGarden[]; more: boolean };
type Player = Pick<ScreenProps, "save" | "set" | "start" | "reduced">;

function gardenSave({
  name: _name,
  planted,
  companion,
  trophies: _trophies,
  ...world
}: PublicGarden): Save {
  return {
    ...initial,
    companion: companion ?? "pip",
    order: Array.from({ length: planted }, (_, i) => i),
    world,
  };
}

export function TrophySharing({ save, set }: Pick<Player, "save" | "set">) {
  const shared = save.world?.shareTrophies === true;
  return (
    <View style={styles.sharing}>
      <Text style={ui.small}>
        Share the level, merge counts and final flower positions of your
        displayed trophies. Tap lists and saved goals are never sent to
        visitors. Some patterns have only one solution.
      </Text>
      <Btn
        title={shared ? "Hide trophy patterns" : "Share trophy patterns"}
        action={() =>
          set((prev) => ({
            ...prev,
            world: {
              ...prev.world,
              shareTrophies:
                prev.world?.publicGarden === true && !prev.world?.shareTrophies,
            },
          }))
        }
      />
    </View>
  );
}

// Use only explicitly published plots, even if the owner has since earned more flowers.
export function PublicPreview({
  save,
  width,
}: Pick<Player, "save"> & { width: number }) {
  const slots = save.world?.slots?.slice(0, 5) ?? [];
  const trophies =
    save.world?.publicGarden && save.world?.shareTrophies ? pinned(save) : [];
  const preview = save.world?.publicGarden
    ? { ...save, records: {}, world: { ...save.world, slots, hybrids: [] } }
    : save;
  return (
    <GardenScene
      save={preview}
      width={width}
      trophies={trophies}
      trophySet={displaySet(trophies, slots)}
    />
  );
}

const cx = (n: number) => 10 + x(n) * 20;
const cy = (n: number) => 10 + y(n) * 20;
function Formation({ trophy }: { trophy: Trophy }) {
  const { mask, finish } = trophy;
  const incoming = points(mask);
  return (
    <View
      accessible
      accessibilityLabel={`Final merge from ${incoming.map(label).join(", ")} into ${label(finish)}`}
      style={styles.diagram}
    >
      <Svg width={100} height={100} viewBox="0 0 100 100" accessible={false}>
        {cells.map((c) => (
          <Circle key={c} cx={cx(c)} cy={cy(c)} r={1.5} fill="#96b4a3" />
        ))}
        {incoming.map((c) => (
          <Line
            key={c}
            x1={cx(c)}
            y1={cy(c)}
            x2={cx(finish)}
            y2={cy(finish)}
            stroke="#32745d"
            strokeDasharray="3 2"
          />
        ))}
        {incoming.map((c) => (
          <Circle
            key={c}
            cx={cx(c)}
            cy={cy(c)}
            r={5}
            fill="#ffce55"
            stroke="#86510f"
          />
        ))}
        <Circle
          cx={cx(finish)}
          cy={cy(finish)}
          r={6}
          fill="#fffcde"
          stroke="#125542"
          strokeWidth={1.5}
        />
        <Circle cx={cx(finish)} cy={cy(finish)} r={3} fill="#125542" />
      </Svg>
    </View>
  );
}

function Inspector({
  trophy,
  owned,
  player,
}: {
  trophy: Trophy;
  owned: Trophy[];
  player: Player;
}) {
  const [reveal, show] = useState(false);
  const goal = goalFor(trophy);
  const collected = owned.some((t) => goalMatches(goal, t));
  const shape = goal.mask !== undefined;
  return (
    <View style={styles.inspect}>
      <Text style={ui.over}>
        Classic {trophy.level} · {label(trophy.finish)} finish
      </Text>
      <Text
        style={[s.heading, { fontSize: 22 }]}
        accessibilityLiveRegion="polite"
      >
        {trophyTitle(trophy)}
      </Text>
      <Text style={ui.small}>
        {name(trophy.seed)} ·{" "}
        {trophy.perfect ? "Shortest solution" : "Winning solution"}
      </Text>
      <View style={s.row}>
        <TrophyFlower trophy={trophy} size={108} />
        {(shape || reveal) && <Formation trophy={trophy} />}
      </View>
      <Text style={ui.over}>
        {shape ? "Example merge counts" : "Target merge counts"}
      </Text>
      <Text style={styles.counts}>{trophy.counts.join(" → ")}</Text>
      <Text style={ui.small}>
        {shape
          ? `Recreate the gold formation and merge at ${label(trophy.finish)}. Earlier moves can differ.`
          : `Merge these counts in order and finish at ${label(trophy.finish)}. Your flower can have different colors.`}
      </Text>
      {!shape && (
        <Btn
          title={reveal ? "Hide final merge" : "Show final merge hint"}
          action={() => show(!reveal)}
        />
      )}
      {collected && <Text style={ui.over}>Already in your album</Text>}
      <ChallengeButton
        goal={goal}
        save={player.save}
        set={player.set}
        start={player.start}
      />
    </View>
  );
}

function Tour({
  garden,
  owned,
  player,
}: {
  garden: PublicGarden;
  owned: Trophy[];
  player: Player;
}) {
  const { width } = useWindowDimensions();
  const [selected, inspect] = useState<number>();
  const trophies = garden.trophies ?? [];
  const active = trophies.find((t) => t.seed === selected);
  const setName = displaySet(trophies, garden.slots);
  return (
    <>
      <View style={styles.scene}>
        <GardenScene
          save={gardenSave(garden)}
          width={Math.min(width - 86, 340)}
          reduced={player.reduced}
          trophies={trophies}
          trophySet={setName}
          onInspectTrophy={(t) => inspect(t.seed)}
        />
      </View>
      {trophies.length > 0 && (
        <>
          <Text style={ui.over}>{setName ?? "Verified trophy patterns"}</Text>
          <Text style={ui.small}>
            Tap a flower or choose its pattern below.
          </Text>
          <View style={s.row}>
            {trophies.map((trophy) => (
              <Pressable
                key={trophy.seed}
                accessibilityRole="button"
                accessibilityLabel={`Inspect ${name(trophy.seed)}, level ${trophy.level}, merges ${trophy.counts.join(", ")}, finish ${label(trophy.finish)}`}
                accessibilityState={{ selected: active === trophy }}
                onPress={() => inspect(trophy.seed)}
                style={({ pressed }) => [
                  styles.option,
                  active === trophy && styles.chosen,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <TrophyFlower trophy={trophy} size={46} />
                <Text style={styles.number}>Lv. {trophy.level}</Text>
              </Pressable>
            ))}
          </View>
          {active && (
            <Inspector
              key={active.seed}
              trophy={active}
              owned={owned}
              player={player}
            />
          )}
        </>
      )}
    </>
  );
}

function relevance(trophy: Trophy, owned: Trophy[], save: Save) {
  const goal = goalFor(trophy);
  if (owned.some((t) => goalMatches(goal, t))) return 1;
  return canPlay(save, openLevel(goal.level)) ? 3 : 2;
}

// A garden with no community data can still teach the five Level 1 endings.
const starterPatterns = [
  [2, 12],
  [2, 7, 17, 12],
  [2, 10, 14, 12],
  [2, 10, 6, 14, 18, 12],
  [2, 10, 14, 8, 16, 12],
].flatMap((path) => trophyFor(1, path) ?? []);

// Rank only the current page. The server still needs the original name cursor.
export function GardenVisits({
  gardens,
  player,
  selected,
  visit,
  invite,
  allowExample,
}: {
  gardens: PublicGarden[];
  player: Player;
  selected: string;
  visit: (name: string) => void;
  invite?: () => void;
  allowExample: boolean;
}) {
  const { width } = useWindowDimensions();
  const { save } = player;
  const owned = useMemo(() => album(save), [save]);
  const ranked = useMemo(
    () =>
      gardens
        .map((garden) => {
          const trophies = garden.trophies ?? [];
          const priority = Math.max(
            0,
            ...trophies.map((t) => relevance(t, owned, save)),
          );
          const setName = displaySet(trophies, garden.slots);
          const description =
            priority === 3
              ? "New pattern to grow"
              : priority === 2
                ? "Save a future pattern"
                : priority === 1
                  ? "Pattern collected"
                  : "";
          const summary = [setName, description].filter(Boolean).join(" · ");
          return { garden, priority, summary, setName };
        })
        .sort((a, b) => b.priority - a.priority),
    [gardens, owned, save],
  );
  const index = ranked.findIndex(({ garden }) => garden.name === selected);
  if (index >= 0) {
    const { garden } = ranked[index];
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={s.heading}>
          {garden.name}
        </Text>
        <Text style={ui.small}>
          {worlds[seasonFor(garden.season)][0]} · {garden.planted} planted
        </Text>
        <Tour key={garden.name} garden={garden} player={player} owned={owned} />
        <View style={s.row}>
          <Btn
            title={invite ? "All gardens" : "Leave garden"}
            icon="back"
            action={() => visit("")}
          />
          {invite && (
            <Btn title="Invite to play" icon="share" action={invite} />
          )}
          {ranked.length > 1 && (
            <>
              <Btn
                title="‹"
                access="Previous garden"
                disabled={index === 0}
                action={() => visit(ranked[index - 1].garden.name)}
              />
              <Btn
                title="›"
                access="Next garden"
                disabled={index === ranked.length - 1}
                action={() => visit(ranked[index + 1].garden.name)}
              />
            </>
          )}
        </View>
      </View>
    );
  }
  const sample =
    allowExample && !ranked.some((r) => r.priority > 0)
      ? (starterPatterns.find(
          (trophy) => !owned.some((t) => goalMatches(goalFor(trophy), t)),
        ) ?? starterPatterns[0])
      : undefined;
  return (
    <View style={{ width: "100%", gap: 12 }}>
      {sample && (
        <View style={styles.card}>
          <Text style={ui.over}>Example · First garden</Text>
          <Text style={ui.small}>
            Try a Level 1 pattern while you wait for gardeners to share theirs.
          </Text>
          <Inspector trophy={sample} owned={owned} player={player} />
        </View>
      )}
      {ranked.map(({ garden, summary, setName }) => {
        const season = worlds[seasonFor(garden.season)][0];
        return (
          <Pressable
            key={garden.name}
            accessibilityRole="button"
            accessibilityLabel={`Visit ${garden.name}, ${garden.planted} planted, ${season}${summary ? ", " + summary : ""}`}
            onPress={() => visit(garden.name)}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
          >
            <View style={ui.line}>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={ui.lead}>
                  {garden.name}
                </Text>
                <Text style={[ui.small, { textAlign: "left" }]}>
                  {season} · {garden.planted} planted
                </Text>
              </View>
              <Text style={styles.link}>Visit ›</Text>
            </View>
            <View style={styles.scene} pointerEvents="none">
              <GardenScene
                width={Math.min(width - 86, 336)}
                save={gardenSave(garden)}
                trophies={garden.trophies}
                trophySet={setName}
              />
            </View>
            {!!summary && <Text style={styles.tag}>{summary}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  sharing: {
    width: "100%",
    gap: 8,
    paddingTop: 12,
    borderTopColor: "#24533b29",
    borderTopWidth: 1,
  },
  card: {
    width: "100%",
    gap: 9,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#fffdf6",
    borderWidth: 1.5,
    borderColor: "#76572b33",
    borderRadius: 21,
    boxShadow: "0 3px 0 #63451b21",
  },
  scene: {
    borderWidth: 2.5,
    borderColor: "#fff8e1",
    borderRadius: 20,
    overflow: "hidden",
    boxShadow: "0 3px 8px #15433025",
  },
  inspect: {
    width: "100%",
    padding: 12,
    gap: 7,
    alignItems: "center",
    borderColor: "#d5a746",
    borderWidth: 1.5,
    borderRadius: 18,
    backgroundColor: "#fff4d8",
  },
  counts: {
    fontFamily: t.title,
    fontSize: 20,
    color: "#623c1c",
    textAlign: "center",
  },
  diagram: {
    padding: 4,
    backgroundColor: "#fffef1",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e3d9ae",
  },
  option: {
    padding: 5,
    alignItems: "center",
    backgroundColor: "#eaf3e6",
    borderColor: "#acc7ad",
    borderRadius: 14,
    borderWidth: 1.5,
  },
  chosen: { backgroundColor: "#fff0bf", borderColor: "#ac7208" },
  number: { fontFamily: t.body, fontSize: 12, fontWeight: "700", color: t.ink },
  link: {
    ...ui.over,
    letterSpacing: 0.5,
    backgroundColor: "#d9efc9",
    padding: 8,
    borderRadius: 12,
  },
  tag: { ...ui.small, color: "#174c39", fontWeight: "800" },
});
