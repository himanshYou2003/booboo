import React from "react";
import { Text, View, Pressable } from "react-native";
import { Flower, name, species } from "../../components/art";
import { Btn, s } from "../../components/controls";
import { Heading, ui } from "../../components/layout";
import { t } from "../../components/theme";
import type { ScreenProps } from "../../hooks/useGame";
import { Expeditions } from "./Expeditions";
import guide from "./guide.json";
import { rarity } from "./weeklyGoals";
import { campaign } from "../../content/catalog";
import { canPlay } from "../../progress/levels";
import { label } from "../../engine/puzzle";
import { fieldGuide, claim, rarities } from "./quests";

export function Botany({ save, set, go, start }: ScreenProps) {
  const { tasks, active, remaining, found } = React.useMemo(
    () => fieldGuide(save),
    [save],
  );
  const [family, choose] = React.useState(0);
  const [selected, select] = React.useState<number>();
  const hint = selected === undefined ? undefined : guide[selected];
  const board = hint && campaign[hint.level - 1];
  const [rotation, rotate] = React.useState(0);
  const others = remaining.filter((t) => !active.includes(t));
  return (
    <>
      <Heading label="Personal quests" title="Field guide" />
      <Text style={ui.small}>
        Grow special varieties at your own pace. Claim a flower to plant it in
        your garden.
      </Text>
      {active.map((task, i) => (
        <View
          key={task.id}
          style={{
            borderRadius: 22,
            width: "100%",
            padding: 14,
            backgroundColor: task.done ? "#fff0b8" : t.paper,
            gap: 8,
          }}
        >
          <View style={ui.line}>
            <Flower layer seed={task.seed} size={56} />
            <View style={{ flex: 1 }}>
              <Text style={[ui.over, { textAlign: "left" }]}>
                {rarities[task.rarity]}
              </Text>
              <Text style={ui.lead}>{task.reward}</Text>
              <Text style={ui.small}>
                {
                  {
                    swift: "Wind chime",
                    combo: "Golden petals",
                    mastery: "Amber dusk theme",
                    hybrid: "Butterfly visitor",
                  }[task.id]
                }
              </Text>
              <Text style={[ui.small, { textAlign: "left" }]}>{task.goal}</Text>
            </View>
          </View>
          <View style={s.row}>
            <Btn
              title={task.done ? "Plant reward" : "Try quest"}
              access={(task.done ? "Plant " : "Try ") + task.reward}
              active={task.done}
              action={() =>
                task.done ? set((v) => claim(v, task.id)) : go(task.route)
              }
            />
            {!!others.length && (
              <Btn
                title="Swap"
                action={() => {
                  rotate(rotation + 1);
                  set((v) => ({
                    ...v,
                    world: {
                      ...v.world,
                      quests: active.map((a, j) =>
                        i === j ? others[rotation % others.length].id : a.id,
                      ),
                    },
                  }));
                }}
              />
            )}
          </View>
        </View>
      ))}
      {!active.length && (
        <Text style={s.text}>
          {remaining.length === 0 &&
          save.world?.rewards?.length === tasks.length
            ? "Every special flower is yours!"
            : "Keep planting Classic flowers to open new quests."}
        </Text>
      )}
      <Expeditions {...{ save, set, go }} />
      <Text style={ui.title}>Rare specimens</Text>
      {tasks.map((item) => {
        const earned = save.world?.rewards?.includes(item.id);
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            disabled={!earned && !item.done}
            style={ui.tile}
            onPress={() =>
              earned
                ? set((v) => ({
                    ...v,
                    world: {
                      ...v.world,
                      slots: [
                        item.seed,
                        ...(v.world?.slots ?? []).filter(
                          (x) => x !== item.seed,
                        ),
                      ].slice(0, 5),
                    },
                  }))
                : set((v) => claim(v, item.id))
            }
          >
            <View style={{ opacity: earned ? 1 : 0.5 }}>
              <Flower size={42} seed={item.seed} layer />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ui.lead}>
                {item.reward} · {rarities[item.rarity]}
              </Text>
              <Text style={[ui.small, { textAlign: "left" }]}>
                {earned
                  ? save.world?.slots?.includes(item.seed)
                    ? "Planted"
                    : "Tap to plant again"
                  : item.done
                    ? "Tap to claim"
                    : item.goal}
              </Text>
            </View>
          </Pressable>
        );
      })}
      <Heading
        label={found.size + " of 64 discovered"}
        title="Flower families"
      />
      <View style={s.row}>
        {species.map((label, i) => (
          <Btn
            key={label}
            title={label}
            active={family === i}
            action={() => {
              choose(i);
              select(undefined);
            }}
          />
        ))}
      </View>
      <View style={s.row}>
        {Array.from({ length: 8 }, (_, i) => {
          const index = family * 8 + i;
          const seed = 256 + family * 32 + i;
          const owned = found.has(family * 8 + i);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                name(seed) +
                ", " +
                rarities[rarity(index)] +
                (owned ? ", discovered" : ", reveal clue")
              }
              onPress={() => select(index)}
              key={i}
              style={{
                width: 90,
                alignItems: "center",
                padding: 3,
                backgroundColor: selected === index ? t.paper : "transparent",
                borderRadius: 12,
              }}
            >
              <View style={{ opacity: owned ? 1 : 0.21 }}>
                <Flower size={54} seed={seed} layer />
              </View>
              <Text style={ui.small}>{owned ? name(seed) : "Unknown"}</Text>
              <Text style={ui.small}>{rarities[rarity(index)]}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={ui.small}>
        Tap a silhouette for its growing instructions. Rarity reflects how often
        it appears across 1,000 reference solutions.
      </Text>
      {hint && board && (
        <View style={s.panel}>
          <Text style={ui.lead}>
            {board.title} · {hint.path.length} moves
          </Text>
          <Text style={ui.small}>
            Finish at {label(hint.path[hint.path.length - 1])} · {hint.count}{" "}
            reference blooms
          </Text>
          <Btn
            title={
              canPlay(save, board)
                ? "Try this level"
                : "Unlock at Level " + hint.level
            }
            disabled={!canPlay(save, board)}
            action={() => start(board)}
          />
          <RouteHint key={hint.level} path={hint.path} />
        </View>
      )}
      <Btn title="My garden" action={() => go("living")} />
    </>
  );
}

function RouteHint({ path }: { path: number[] }) {
  const [show, reveal] = React.useState(false);
  return show ? (
    <Text style={s.text}>{path.map(label).join(" → ")}</Text>
  ) : (
    <Btn title="Reveal route" action={() => reveal(true)} />
  );
}
