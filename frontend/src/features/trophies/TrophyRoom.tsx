import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Btn, s } from "../../components/controls";
import { ui } from "../../components/layout";
import { t } from "../../components/theme";
import { Flower, name } from "../../components/art";
import { label, points } from "../../engine/puzzle";
import {
  album,
  displaySet,
  goalKey,
  goalMatches,
  pinned,
  plotOrder,
  type Specimen,
  type Trophy,
} from "../../engine/trophies";
import type { Save } from "../../progress/game";
import { planting } from "../living/landscape";
import { GardenScene } from "../living/GardenScene";
import { TrophyFlower } from "./TrophyFlower";
import { ChallengeButton, type Actions } from "./ChallengeButton";
import {
  collections,
  display,
  goalText,
  goalsFor,
  setLayout,
  trophyTitle,
} from "./collections";

type Props = Actions & {
  reduced: boolean;
  initial?: Trophy;
  close: () => void;
};
type Tab = "Flowers" | "Sets" | "Goals";
const plots = ["Centre", "Left", "Right", "Far left", "Far right"];
export function TrophyRoom({
  save,
  set,
  start,
  reduced,
  initial,
  close,
}: Props) {
  const [tab, change] = useState<Tab>("Flowers");
  const [focus, select] = useState(initial?.seed);
  const [page, turn] = useState(0);
  const [level, open] = useState(initial?.level ?? 1);
  const [before, undo] =
    useState<Pick<NonNullable<Save["world"]>, "slots" | "trophies">>();
  const [notice, say] = useState("");
  const { width } = useWindowDimensions();
  const all = useMemo(
    () => album(save),
    [save.records, save.world?.trophyAlbum, save.world?.trophies],
  );
  const chosen = all.find((v) => v.seed === focus) ?? all[0];
  const slots = planting(save),
    pins = pinned(save);
  const active = displaySet(pins, slots);
  const group = collections.find((c) => c.level === level);
  const goals = goalsFor(level);
  const matched = goals.map((g) => all.find((v) => goalMatches(g, v)));
  const layout = group && setLayout(level, all);
  const player = {
    save,
    set,
    start: (p: Save["current"]) => {
      close();
      start(p);
    },
  };
  const scroll = React.useRef<ScrollView>(null);
  function top() {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function switchTab(next: Tab) {
    change(next);
    say("");
    top();
  }
  function inspect(v: Specimen) {
    select(v.seed);
    open(v.level);
    switchTab("Flowers");
  }
  function plant(items: Specimen[], slot?: number) {
    undo({ slots: save.world?.slots, trophies: save.world?.trophies });
    set((prev) => display(prev, items, slot));
    say(
      slot === undefined
        ? "Collection arranged"
        : name(items[0].seed) + " planted · " + plots[slot],
    );
    top();
  }
  return (
    <Modal visible onRequestClose={close} animationType="none">
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f9f7e9" }}>
        <View
          style={[
            s.row,
            {
              justifyContent: "space-between",
              paddingHorizontal: 14,
              paddingVertical: 6,
            },
          ]}
        >
          <Text style={[s.heading, { fontSize: 24 }]}>Trophy garden</Text>
          <Btn title="Done" action={close} />
        </View>
        <View style={[s.row, { paddingBottom: 9 }]}>
          {(["Flowers", "Sets", "Goals"] as const).map((k) => (
            <Btn
              key={k}
              title={k}
              active={tab === k}
              action={() => switchTab(k)}
            />
          ))}
        </View>
        <ScrollView ref={scroll} contentContainerStyle={styles.list}>
          {!!notice && (
            <Text style={ui.over} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          )}
          {before && (
            <Btn
              title="Undo arrangement"
              action={() => {
                set((prev) => ({
                  ...prev,
                  world: { ...prev.world, ...before },
                }));
                undo(undefined);
                say("Arrangement restored");
              }}
            />
          )}
          {(before || tab === "Sets") && slots.length > 0 && (
            <View style={styles.scene}>
              <GardenScene
                save={save}
                width={Math.min(384, width - 44)}
                reduced={reduced}
                trophies={pins}
                trophySet={active}
              />
            </View>
          )}
          {active && <Text style={ui.over}>✦ {active} · On display</Text>}
          {tab === "Flowers" && (
            <>
              {chosen ? (
                <View style={styles.card}>
                  <Text style={ui.over}>
                    Classic {chosen.level} · {name(chosen.seed)}
                  </Text>
                  <Text style={s.heading}>{trophyTitle(chosen)}</Text>
                  <TrophyFlower trophy={chosen} size={140} />
                  <Text style={styles.pattern}>
                    {chosen.counts.join(" → ")} · {label(chosen.finish)}
                  </Text>
                  <Text style={ui.small}>
                    Each pair of leaves records two flowers merged, from the
                    bloom down.{" "}
                    {chosen.perfect
                      ? "A gold stem marks a shortest route."
                      : "Try a shortest route for a gold stem."}
                  </Text>
                  <Text style={ui.small}>
                    Gold tips show the final flowers at{" "}
                    {points(chosen.mask).map(label).join(", ")}.
                  </Text>
                  <Text style={ui.over}>Choose a spot to plant</Text>
                  <View style={s.row}>
                    {plotOrder.map((i) => {
                      const n = slots[i],
                        on =
                          n === chosen.seed && pins.some((t) => t.seed === n),
                        enabled =
                          i < slots.length ||
                          (i === slots.length && !slots.includes(chosen.seed));
                      return (
                        <Pressable
                          key={i}
                          accessibilityRole="button"
                          accessibilityLabel={
                            "Plant in " +
                            plots[i] +
                            (n !== undefined ? ", " + name(n) : "")
                          }
                          accessibilityState={{
                            disabled: !enabled,
                            selected: on,
                          }}
                          disabled={!enabled}
                          onPress={() => plant([chosen], i)}
                          style={({ pressed }) => [
                            styles.spot,
                            {
                              opacity: !enabled ? 0.3 : pressed ? 0.65 : 1,
                              backgroundColor: on ? "#f5d488" : "#e6f0de",
                            },
                          ]}
                        >
                          {n === undefined ? (
                            <Text style={s.text}>+</Text>
                          ) : (
                            <Flower seed={n} size={32} layer />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                  <Text style={ui.small}>
                    Tap a matching flower to pin it. Gold marks your pinned
                    selection. Swapping or replacing keeps the original pattern.
                  </Text>
                  <Btn
                    title="Find another pattern"
                    action={() => {
                      open(chosen.level);
                      switchTab("Sets");
                    }}
                  />
                </View>
              ) : (
                <Text style={ui.small}>
                  Complete a Classic level to grow your first trophy. Explore
                  Sets to pick a challenge.
                </Text>
              )}
              {all.length > 0 && (
                <>
                  <Text style={ui.over}>
                    Your album · {all.length}{" "}
                    {all.length === 1 ? "flower" : "flowers"}
                  </Text>
                  <View style={s.row}>
                    {all.slice(page * 9, page * 9 + 9).map((v) => (
                      <Pressable
                        key={v.level + ":" + v.path.join()}
                        accessibilityRole="button"
                        accessibilityLabel={
                          "Inspect level " +
                          v.level +
                          " · " +
                          v.counts.join(" then ") +
                          " at " +
                          label(v.finish)
                        }
                        onPress={() => inspect(v)}
                        style={({ pressed }) => [
                          styles.tile,
                          {
                            opacity: pressed ? 0.7 : 1,
                            borderColor: chosen === v ? "#bd812d" : "#d8dfc8",
                          },
                        ]}
                      >
                        <TrophyFlower trophy={v} size={72} />
                        <Text style={ui.small}>
                          {v.level} · {label(v.finish)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  {all.length > 9 && (
                    <View style={s.row}>
                      <Btn
                        title="Previous"
                        disabled={!page}
                        action={() => turn(page - 1)}
                      />
                      <Text style={ui.small}>
                        {page + 1}/{Math.ceil(all.length / 9)}
                      </Text>
                      <Btn
                        title="Next"
                        disabled={(page + 1) * 9 >= all.length}
                        action={() => turn(page + 1)}
                      />
                    </View>
                  )}
                </>
              )}
            </>
          )}
          {tab === "Sets" && (
            <>
              <View style={s.row}>
                {collections.map((c) => (
                  <Btn
                    key={c.level}
                    title={"Lv " + c.level}
                    active={level === c.level}
                    action={() => open(c.level)}
                  />
                ))}
              </View>
              <View style={styles.card}>
                <Text style={ui.over}>
                  Level {level} · {matched.filter(Boolean).length}/
                  {goals.length} discovered
                </Text>
                <Text style={s.heading}>
                  {group?.title ?? "Shortest patterns"}
                </Text>
                <Text style={ui.small}>
                  {group?.rule ??
                    "Find each sequence of merge sizes and finish on the specified cell."}
                </Text>
                {layout && (
                  <Btn
                    title={"Arrange " + group!.title}
                    active
                    action={() => plant(layout)}
                  />
                )}
                {layout && (
                  <Text style={ui.small}>
                    Replaces the first {layout.length} spots. You can undo here.
                  </Text>
                )}
              </View>
              {goals.map((g, i) => (
                <View style={styles.card} key={goalKey(g)}>
                  <Text style={ui.over}>
                    {g.mask ? "Final formation" : "Merge counts"} · {i + 1}
                  </Text>
                  <Text style={styles.pattern}>{goalText(g)}</Text>
                  {matched[i] ? (
                    <Btn
                      title="View earned flower"
                      action={() => inspect(matched[i]!)}
                    />
                  ) : (
                    <ChallengeButton {...player} goal={g} />
                  )}
                </View>
              ))}
            </>
          )}
          {tab === "Goals" && (
            <>
              <Text style={s.heading}>Saved patterns</Text>
              <Text style={ui.small}>
                Save a pattern from Sets or a garden visit. Starting a goal
                keeps your current moves. You can undo or restart in the puzzle.
              </Text>
              {(save.world?.trophyGoals ?? []).map((g) => {
                const earned = all.find((t) => goalMatches(g, t));
                return (
                  <View style={styles.card} key={goalKey(g)}>
                    <Text style={ui.over}>
                      Classic {g.level} · {earned ? "Collected" : "To grow"}
                    </Text>
                    <Text style={styles.pattern}>{goalText(g)}</Text>
                    {earned && (
                      <Btn
                        title="View earned flower"
                        action={() => inspect(earned)}
                      />
                    )}
                    <ChallengeButton {...player} goal={g} />
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  list: {
    alignItems: "center",
    width: "100%",
    maxWidth: 440,
    padding: 14,
    paddingBottom: 54,
    gap: 12,
    alignSelf: "center",
  },
  card: {
    backgroundColor: "#fffef7",
    borderWidth: 1.5,
    borderColor: "#d8dcc3",
    borderRadius: 22,
    padding: 14,
    width: "100%",
    gap: 9,
    alignItems: "center",
  },
  pattern: {
    fontFamily: t.title,
    fontSize: 19,
    color: "#125542",
    textAlign: "center",
  },
  spot: {
    width: 44,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  tile: {
    width: "30%",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 6,
    backgroundColor: "#fffdf5",
  },
  scene: { overflow: "hidden", borderRadius: 19 },
});
