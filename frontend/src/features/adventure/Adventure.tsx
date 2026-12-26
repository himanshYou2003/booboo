import { GardenFlower, SeasonVisitor, gardenName } from "../living/SeasonArt";
import { Resident, Relic } from "../living/GardenLife";

import {
  seasonFor,
  seasonalThemes,
  seasonalVisitors,
  seasonalFlowers,
} from "../../content/season";
import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Butterfly, Flower, Icon } from "../../components/art";
import { Btn, s } from "../../components/controls";
import { ui } from "../../components/layout";
import { t } from "../../components/theme";
import { bit, cells, label, points } from "../../engine/puzzle";
import type { ScreenProps } from "../../hooks/useGame";
import { Pager } from "../../components/Pager";
import { guardianSong } from "./music";
import { Clearing, Guardian } from "./Guardian";
import { play } from "../../platform/audio";
import {
  complete,
  guardians,
  lessons,
  seasons,
  stageId,
  type Chapter,
} from "./catalog";
import {
  begin,
  cleared,
  reflect,
  rules,
  sleeping,
  solver,
  step,
  target,
  type Puzzle,
  type State,
} from "./rules";

const sections = { Magic: lessons, Seasons: seasons, Guardians: guardians };
type Section = keyof typeof sections;
type Play = { chapter: Chapter; index: number };

export function Adventure({
  save,
  set,
  go,
  seasonal,
}: ScreenProps & { seasonal?: boolean }) {
  const [section, choose] = useState<Section>(seasonal ? "Seasons" : "Magic");
  const [page, turn] = useState(0);
  const [active, open] = useState<Play | undefined>(() => {
    if (!seasonal) return;
    const chapter = seasons[seasonFor(save.world?.season)] ?? seasons[0];
    return {
      chapter,
      index: Math.max(
        0,
        chapter.stages.findIndex(
          (_, i) => !save.world?.stages?.includes(stageId(chapter, i)),
        ),
      ),
    };
  });
  const ids = save.world?.stages ?? [];
  const season = seasonFor(save.world?.season);
  if (active) {
    const { chapter, index } = active;
    return (
      <Trial
        key={stageId(chapter, index)}
        chapter={chapter}
        index={index}
        sound={save.sound}
        exit={() => open(undefined)}
        advance={() => open({ chapter, index: index + 1 })}
        finish={() =>
          set((prev) => ({
            ...prev,
            world: {
              ...prev.world,
              stages: complete(prev.world?.stages ?? [], chapter, index),
            },
          }))
        }
      />
    );
  }
  const list = sections[section];
  const pages = Math.ceil(list.length / 10);
  const count = list.filter((c) => ids.includes(c.id)).length;
  return (
    <>
      <Text style={s.heading}>Wild gardens</Text>
      <View style={[s.row, { gap: 4 }]}>
        {(Object.keys(sections) as Section[]).map((tab) => (
          <Btn
            key={tab}
            title={tab}
            style={{ paddingHorizontal: 9 }}
            active={tab === section}
            action={() => {
              turn(0);
              choose(tab);
            }}
          />
        ))}
      </View>
      <Text style={ui.small}>
        {count} / {list.length} cleared ·{" "}
        {section === "Magic"
          ? "Try each new rule at your own pace."
          : section === "Seasons"
            ? "Finish a pair to unlock its garden motif."
            : "Plant Classic flowers to meet guardians. Win three trials for a flower, visitor and relic."}
      </Text>
      <View style={{ width: "100%", gap: 9 }}>
        {pages > 1 && <Pager page={page} pages={pages} turn={turn} />}
        {list.slice(page * 10, page * 10 + 10).map((chapter) => {
          const locked = save.order.length < chapter.unlock;
          const done = ids.includes(chapter.id);
          const resume = chapter.stages.findIndex(
            (_, i) => !ids.includes(stageId(chapter, i)),
          );
          const status = locked
            ? "Plant " +
              (chapter.unlock - save.order.length) +
              " more · Level map"
            : done
              ? "Cleared · Play again"
              : chapter.stages.length === 1
                ? "Try puzzle"
                : "Stage " + (resume + 1) + " of " + chapter.stages.length;
          const featured = chapter === seasons[season];
          return (
            <Pressable
              key={chapter.id}
              accessibilityRole="button"
              accessibilityLabel={chapter.title + ", " + status}
              onPress={() =>
                locked
                  ? go("classic")
                  : open({ chapter, index: Math.max(0, resume) })
              }
              style={({ pressed }) => [
                ui.tile,
                { opacity: pressed ? 0.6 : 1 },
                featured && { backgroundColor: chapter.tint, borderRadius: 20 },
              ]}
            >
              <View style={[ui.badge, { backgroundColor: chapter.tint }]}>
                {chapter.unlock ? (
                  <Guardian level={chapter.unlock} seed={chapter.seed} />
                ) : section === "Seasons" ? (
                  <GardenFlower
                    seed={seasonalFlowers[seasons.indexOf(chapter)]}
                    size={40}
                  />
                ) : chapter.stages[0].kind === "butterfly" ? (
                  <Butterfly seed={2} />
                ) : (
                  <Flower seed={chapter.seed} size={39} layer={done} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ui.lead}>{chapter.title}</Text>
                <Text style={[ui.small, { textAlign: "left" }]}>
                  {chapter.unlock
                    ? "Level " + chapter.unlock + " · "
                    : featured
                      ? "Your season · "
                      : ""}
                  {status}
                </Text>
              </View>
              <Icon
                icon={done ? "star" : locked ? "grid" : "play"}
                color={done ? "#a66a00" : t.ink}
              />
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

function Trial({
  chapter,
  index,
  finish,
  exit,
  advance,
  sound,
}: Play & {
  finish: () => void;
  exit: () => void;
  advance: () => void;
  sound: boolean;
}) {
  const p = chapter.stages[index];
  const season = seasons.indexOf(chapter);
  const [history, record] = useState(() => [begin(p)]);
  const [hint, guide] = useState<number>();
  const solve = useMemo(() => solver(p), [p]);
  const state = history[history.length - 1];
  const win = cleared(p, state);
  // Leave the board responsive while the chapter plays its final cadence.
  useEffect(() => {
    if (!win || !sound || chapter.stages.length === 1) return;
    const song = chapter.unlock
      ? guardianSong(chapter.unlock, index)
      : undefined;
    const tones = song?.notes ?? seasonalThemes[season];
    const ids = tones.map((tone, i) =>
      setTimeout(
        () => play(tone, i === tones.length - 1, !!song && i % 4 === 0),
        (song?.beat ?? 180) * (i + 1),
      ),
    );
    return () => ids.forEach((id) => clearTimeout(id));
  }, [win, sound, chapter, index, season]);
  const next = solve(state);
  const available = cells.map((c) => step(p, state, c));
  const { width, height } = useWindowDimensions();
  const size = Math.max(
    190,
    Math.min(width - 82, 340, height * (state.other ? 0.38 : 0.48)),
  );
  function tap(c: number) {
    const after = available[c];
    if (!after || win) return;
    const end = cleared(p, after);
    if (sound) play(c, end && chapter.stages.length === 1, chapter.unlock > 0);
    guide(undefined);
    record([...history, after]);
    if (end) finish();
  }
  const more = index + 1 < chapter.stages.length;
  const message = win
    ? more
      ? "Stage cleared!"
      : chapter.unlock
        ? "Guardian trial complete!"
        : chapter.stages.length > 1
          ? "Season motif unlocked!"
          : "Magic mastered!"
    : !next
      ? "No winning route. Undo a move."
      : hint !== undefined
        ? "Merge at " + label(hint)
        : "Tap a green dot to merge opposite pairs.";
  return (
    <View style={[styles.card, { backgroundColor: chapter.tint }]}>
      <View style={[ui.line, { gap: 6 }]}>
        <Btn icon="back" style={s.circle} access="All trials" action={exit} />
        <View style={{ flex: 1 }}>
          <Text style={ui.over}>
            {chapter.stages.length > 1
              ? chapter.title +
                " · " +
                (index + 1) +
                "/" +
                chapter.stages.length
              : "Magic lesson"}
          </Text>
          <Text style={[s.heading, { fontSize: 22 }]}>{rules[p.kind][0]}</Text>
        </View>
        {chapter.unlock ? (
          <Guardian level={chapter.unlock} seed={chapter.seed} size={42} />
        ) : season >= 0 ? (
          <GardenFlower size={42} seed={seasonalFlowers[season]} />
        ) : (
          <Flower size={42} seed={chapter.seed} layer />
        )}
      </View>
      <Text style={[ui.small, { color: t.ink }]}>{rules[p.kind][1]}</Text>
      {chapter.unlock > 0 && (
        <Clearing stage={index + Number(win)} tint={chapter.tint} />
      )}
      {season >= 0 && win && !more ? (
        <View style={s.panel}>
          <View style={s.row}>
            <GardenFlower size={90} seed={seasonalFlowers[season]} />
            <SeasonVisitor season={season} size={72} />
          </View>
          <Text style={s.text}>
            {gardenName(seasonalFlowers[season])} is yours.
          </Text>
          <Text style={ui.small}>
            Choose {chapter.title} in My garden to welcome{" "}
            {seasonalVisitors[season]}.
          </Text>
        </View>
      ) : chapter.unlock > 0 && win && !more ? (
        <View style={s.panel}>
          <View style={s.row}>
            <Resident size={58} level={chapter.unlock} />
            <Relic size={64} level={chapter.unlock} seed={chapter.seed} />
            <Flower size={62} seed={chapter.seed} layer />
          </View>
          <Text style={s.text}>{chapter.title}’s flower is yours.</Text>
          <Text style={ui.small}>
            Display the visitor and relic in My garden.
          </Text>
        </View>
      ) : (
        <Grid
          {...{ p, state, available, tap, hint, size }}
          seed={chapter.seed}
        />
      )}
      {state.other !== 0 &&
        !((chapter.unlock || season >= 0) && win && !more) && (
          <Grid
            {...{ p, state, available, tap, hint }}
            size={size * 0.57}
            seed={chapter.seed + 2}
            mirrored
          />
        )}
      <Text accessibilityLiveRegion="polite" style={[s.text, { fontSize: 14 }]}>
        {history.length - 1} {history.length === 2 ? "move" : "moves"} ·{" "}
        {message}
      </Text>
      {win ? (
        <View style={s.row}>
          {more && <Btn active title="Next stage" action={advance} />}
          <Btn title="All trials" active={!more} action={exit} />
        </View>
      ) : (
        <View style={s.row}>
          <Btn
            title="Undo"
            disabled={history.length === 1}
            action={() => {
              guide(undefined);
              record(history.slice(0, -1));
            }}
          />
          <Btn
            title="Hint"
            active
            disabled={!next}
            action={() => guide(next?.[0])}
          />
          <Btn
            icon="restart"
            access="Restart trial"
            style={s.circle}
            action={() => {
              record([begin(p)]);
              guide(undefined);
            }}
          />
        </View>
      )}
    </View>
  );
}

function mark(
  p: Puzzle,
  state: State,
  c: number,
): [string, string, string] | undefined {
  if (!(bit(c) & state.marks)) return;
  switch (p.kind) {
    case "stone":
      return ["◆", "stone", "#a6a3ab"];
    case "seed":
      return ["Z", "sleeping seed", "#ebe3ff"];
    case "ice":
      return ["❄", "frozen", "#91dffc"];
    case "rainbow":
      return ["✦", "prism", "#ffadcf"];
    case "portal":
      return p.marks[0] === c
        ? ["◎", "portal ring", "#d8c5ff"]
        : ["↓", "portal exit", "#eae1fa"];
    case "moon":
      return p.marks[0] === c
        ? ["☾", "moon flower", "#b6ccff"]
        : ["☀", "day flower", "#ffe99e"];
    case "water":
      return ["♦", "drop", "#a8eafa"];
    case "butterfly":
      return [
        String(p.marks.indexOf(c) + 1),
        "stop " + (p.marks.indexOf(c) + 1),
        "#ffedb4",
      ];
  }
}

function Grid({
  p,
  state,
  available,
  tap,
  hint,
  size,
  seed,
  mirrored = false,
}: {
  p: Puzzle;
  state: State;
  available: (State | undefined)[];
  tap: (c: number) => void;
  hint?: number;
  size: number;
  seed: number;
  mirrored?: boolean;
}) {
  const board = mirrored ? state.other : state.board;
  const asleep = sleeping(p, state);
  const end = target(p, state);
  return (
    <View
      style={[styles.grid, { width: size, height: size }]}
      accessible={mirrored}
      accessibilityLabel={
        mirrored
          ? "Reflection with flowers on " + points(board).map(label).join(", ")
          : undefined
      }
    >
      {cells.map((c) => {
        const action = mirrored ? reflect(c) : c;
        const occupied = !!(board & bit(c));
        const spot = mark(p, state, c);
        const legal = !!available[action];
        const resting = !!(asleep & bit(c));
        const active = hint === action;
        const text = [
          label(c),
          occupied ? "flower" : "",
          resting ? "sleeping" : "",
          spot?.[1],
          c === end ? "butterfly" : "",
          legal ? "merge" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <Pressable
            key={c}
            accessible={!mirrored}
            accessibilityRole="button"
            accessibilityLabel={text}
            disabled={!legal || mirrored}
            onPress={() => tap(c)}
            style={styles.cell}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.slot,
                  {
                    backgroundColor: active
                      ? t.gold
                      : (spot?.[2] ?? (legal ? "#d9efaf" : "#fffefa")),
                    borderColor: active ? t.ink : legal ? "#43885b" : "#e0e4cb",
                    borderWidth: active ? 3 : 1,
                    opacity: pressed ? 0.55 : 1,
                  },
                ]}
              >
                {occupied && (
                  <View style={{ opacity: resting ? 0.24 : 1 }}>
                    <Flower seed={seed + c * 32} size={size * 0.143} />
                  </View>
                )}
                {c === end && !occupied && (
                  <Butterfly seed={2} size={size * 0.12} />
                )}
                {spot && (
                  <Text
                    style={[
                      s.text,
                      {
                        position: "absolute",
                        fontSize:
                          resting || (!occupied && c !== end)
                            ? size * 0.075
                            : size * 0.041,
                      },
                      ((occupied && !resting) || c === end) && {
                        top: 0,
                        right: 2,
                        backgroundColor: t.paper,
                        borderRadius: 5,
                      },
                    ]}
                  >
                    {spot[0]}
                  </Text>
                )}
                {legal && (
                  <View
                    style={[
                      styles.dot,
                      spot && { position: "absolute", bottom: 2 },
                    ]}
                  />
                )}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    width: "100%",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 24,
    borderColor: "#123f3533",
    borderWidth: 1,
    boxShadow: "0 4px 0 #345f42",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderRadius: 18,
    padding: 4,
    backgroundColor: t.paper,
  },
  cell: { width: "20%", height: "20%", padding: 1.5 },
  slot: {
    flex: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { height: 9, width: 9, borderRadius: 6, backgroundColor: "#146137" },
});
