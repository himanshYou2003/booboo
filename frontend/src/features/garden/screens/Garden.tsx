import { usePulse } from "../../../hooks/usePulse";
import { meadowTints, t } from "../../../components/theme";
import { Sky } from "../components/Sky";
import React, { useState, useRef, useEffect } from "react";
import { Animated, View, Text, Pressable, Platform } from "react-native";
import { Save, mix, fresh } from "../../../progress/game";
import { GardenPager } from "../components/GardenPager";
import {
  gardenPlots,
  initialPage,
  secretUnlocked,
  playbackSlots,
} from "../plots";
import { levelKey } from "../../levelMap/utils/trail";
import { Grass } from "../../gameplay/components/Meadow";
import { puzzle, Puzzle } from "../../../content/catalog";
import { label, x, y } from "../../../engine/puzzle";
import { Butterfly, Flower } from "../../../components/art";
import { Btn, s } from "../../../components/controls";
import { play } from "../../../platform/audio";
export function Treasures({
  save,
  set,
  start,
  width,
  reduced,
}: {
  save: Save;
  set: (v: Save) => void;
  start: (p: Puzzle) => void;
  width: number;
  reduced: boolean;
}) {
  const n = save.order.length;
  const [galleryPage, showGallery] = useState(0);
  const hybrids = React.useMemo(
    () =>
      Object.entries(save.records)
        .filter(([key]) => /^(weekly|secret)\//.test(key))
        .map(([, entry]) => entry.flowers[0].seed),
    [save.records],
  );
  const [page, turn] = useState(() => initialPage(save));
  const plots = gardenPlots(save, page);
  const planted = playbackSlots(save, plots);
  const [target, focus] = useState<number>();
  const [rising, riseWith] = useState<number[]>();
  const [parent, pick] = useState(-1);
  const isMarked = (i: number) =>
    plots[i].level === (parent < 0 ? target : parent);
  const [finale, finish] = useState(false);
  const [flight, fly] = useState<{ seed: number; caption: string } | null>(
    null,
  );
  const pos = useRef(new Animated.ValueXY()).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wind = usePulse(!reduced, 1900);
  const wings = usePulse(!reduced && !!flight, 165);
  const lift = useRef(new Animated.Value(0)).current;
  const w = width / 5;
  const entry = (i: number) => save.records[plots[i].key];
  const flower = (i: number) => entry(i).flowers[0];
  function stop() {
    clearTimeout(timer.current);
    pos.stopAnimation();
    finish(false);
    fly(null);
  }
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      pos.stopAnimation();
    },
    [],
  );
  function perform(queue: number[], closing = false) {
    stop();
    const speed = queue.length > 1 ? 265 : 480;
    function launch(j: number) {
      if (j === queue.length) {
        if (!closing) return stop();
        finish(true);
        fly(null);
        timer.current = setTimeout(stop, 3200);
        return;
      }
      const i = queue[j],
        b = flower(i),
        home = { x: ((i % 5) + 0.5) * w - 20, y: 160 + Math.floor(i / 5) * 87 };
      pos.setValue(home);
      function step(k: number) {
        const c = b.path[k];
        const end = c === undefined;
        const to = end ? home : { x: (x(c) + 0.5) * w - 20, y: y(c) * 27 + 8 };
        fly({
          seed: b.seed,
          caption:
            "Level " +
            plots[i].level +
            " · " +
            b.path
              .slice(0, k + 1)
              .map(label)
              .join(" "),
        });
        if (!reduced)
          Animated.timing(pos, {
            toValue: to,
            duration: speed,
            useNativeDriver: Platform.OS !== "web",
          }).start();
        timer.current = setTimeout(() => {
          if (end) return launch(j + 1);
          if (save.sound) play(c, false, n >= 30);
          step(k + 1);
        }, speed);
      }
      step(0);
    }
    launch(0);
  }
  function tap(i: number) {
    const plot = plots[i];
    if (!plot.planted) return;
    focus(undefined);
    perform([i]);
    if (n < 2) return;
    if (parent < 0 || parent === plot.level)
      return pick(parent === plot.level ? -1 : plot.level);
    const first = Math.min(parent, plot.level),
      last = Math.max(parent, plot.level);
    const seed = mix(
      save.records[levelKey(first)].flowers[0].seed,
      save.records[levelKey(last)].flowers[0].seed,
    );
    set({
      ...save,
      crosses: [seed, ...save.crosses.filter((v) => v !== seed)],
    });
    showGallery(0);
    pick(-1);
  }
  const secret = secretUnlocked(page, n) ? puzzle("secret", page) : null;
  function rise() {
    if (!secret || rising) return;
    stop();
    if (reduced) return start(secret);
    riseWith((save.runs[secret.key] ?? fresh(save, secret)).parents);
    lift.setValue(0);
    Animated.timing(lift, {
      toValue: 1,
      duration: 670,
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      if (finished) start(secret);
    });
  }
  useEffect(() => () => lift.stopAnimation(), [lift]);
  const textColor = { color: save.night ? t.paper : t.ink };
  const secondary = {
    backgroundColor: save.night ? t.paper : "#fffbedb0",
    borderWidth: 0,
    boxShadow: "none",
    paddingHorizontal: 10,
    minHeight: 44,
  };
  const tint = meadowTints[page % meadowTints.length];

  return (
    <>
      <View style={{ width, alignItems: "center", gap: 6 }}>
        <GardenPager
          page={page}
          night={save.night}
          planted={planted.length}
          onPage={(next, level) => {
            riseWith(undefined);
            focus(level);
            stop();
            lift.stopAnimation();
            lift.setValue(0);
            turn(next);
          }}
        />
        <Text style={[s.text, textColor, { fontSize: 14 }]}>
          {flight?.caption ??
            (n < 2
              ? "Tap a flower to hear its melody."
              : parent < 0
                ? "Treasures · Choose two flowers to cross."
                : "Level " + parent + " selected · Choose a second flower.")}
        </Text>
      </View>
      <View
        style={{
          width,
          height: 365,
        }}
      >
        <Sky
          count={n}
          tint={tint}
          width={width}
          night={save.night}
          reduced={reduced}
          finale={
            finale
              ? planted.map((i) => ({ slot: i, seed: flower(i).seed }))
              : []
          }
        />
        {rising
          ? rising.map((seed, i) => (
              <Animated.View
                pointerEvents="none"
                key={i}
                style={{
                  position: "absolute",
                  width: w,
                  alignItems: "center",
                  left: (i % 5) * w,
                  top: 162 + Math.floor(i / 5) * 87,
                  transform: [
                    {
                      translateY: lift.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -110 - (i % 4) * 15],
                      }),
                    },
                  ],
                }}
              >
                <Flower layer seed={seed} size={Math.min(w, 58)} />
              </Animated.View>
            ))
          : plots.map((plot, i) => (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: !plot.planted,
                  selected: isMarked(i),
                }}
                disabled={!plot.planted}
                onPress={() => tap(i)}
                accessibilityLabel={
                  plot.planted
                    ? "Level " + plot.level
                    : (plot.started ? "Resume level " : "Play level ") +
                      plot.level
                }
                style={{
                  position: "absolute",
                  alignItems: "center",
                  left: (i % 5) * w,
                  top: 162 + Math.floor(i / 5) * 87,
                  width: w,
                  height: 88,
                  justifyContent: "flex-end",
                }}
              >
                {plot.planted ? (
                  <Animated.View
                    style={{
                      transform: [
                        {
                          rotate: wind.interpolate({
                            inputRange: [0, 1],
                            outputRange: [
                              (i % 2 ? -4 : 3) + "deg",
                              (i % 2 ? 5 : -3) + "deg",
                            ],
                          }),
                        },
                        {
                          translateX: wind.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-2, 3],
                          }),
                        },
                      ],
                    }}
                  >
                    <Flower
                      layer
                      seed={flower(i).seed}
                      size={Math.min(w, 58)}
                    />
                  </Animated.View>
                ) : (
                  <View
                    style={{
                      height: 56,
                      alignItems: "center",
                      justifyContent: "flex-end",
                    }}
                  >
                    <Grass
                      legal
                      focused={plot.started}
                      size={plot.started ? 94 : 86}
                    />
                  </View>
                )}
                <Text
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  style={[
                    s.text,
                    {
                      maxWidth: w - 3,
                      paddingHorizontal: plot.level > 9999 ? 2 : 7,
                      fontSize: plot.level > 9999 ? 11 : 14,
                      backgroundColor: isMarked(i)
                        ? t.gold
                        : plot.planted
                          ? t.paper
                          : plot.started
                            ? "#ffe598"
                            : "transparent",
                      color:
                        !isMarked(i) &&
                        !plot.planted &&
                        !plot.started &&
                        save.night
                          ? t.paper
                          : t.ink,
                      borderRadius: 12,
                    },
                  ]}
                >
                  {plot.level > 999999
                    ? "…" + String(plot.level).slice(-4)
                    : plot.level}
                </Text>
              </Pressable>
            ))}
        {flight && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              transform: [
                ...pos.getTranslateTransform(),
                {
                  scaleX: wings.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0.46],
                  }),
                },
              ],
            }}
          >
            <Butterfly size={40} seed={flight.seed} />
          </Animated.View>
        )}
      </View>
      <View style={[s.panel, { width, gap: 10 }]}>
        <HybridGallery
          crosses={save.crosses}
          hybrids={hybrids}
          night={save.night}
          page={galleryPage}
          turn={showGallery}
        />
        <View style={[s.row, { gap: 6 }]}>
          {flight || finale ? (
            <Btn style={secondary} title="Stop" action={stop} />
          ) : (
            n >= 5 &&
            planted.length > 0 && (
              <Btn
                style={secondary}
                title="Play garden"
                action={() => perform(planted)}
              />
            )
          )}
          {n >= 60 && planted.length > 0 && !flight && !finale && (
            <Btn
              style={secondary}
              title="Play finale"
              action={() => perform(planted, true)}
            />
          )}
          {secret && (
            <Btn
              title={
                save.records[secret.key] ? "Secret bloom" : "Secret Garden"
              }
              active
              action={rise}
            />
          )}
          {n >= 3 && (
            <Btn
              style={secondary}
              title={save.night ? "Sunrise" : "Moonlight"}
              action={() => set({ ...save, night: !save.night })}
            />
          )}
          {n >= 3 && planted.length > 0 && (
            <Btn
              style={secondary}
              title={
                ["🐝", "🐞", "🐌", "🐸"][(new Date().getDate() + page) % 4]
              }
              access="Garden visitor"
              action={() =>
                perform([
                  planted[(new Date().getDate() + page) % planted.length],
                ])
              }
            />
          )}
          <Btn
            style={secondary}
            icon={save.sound ? "sound" : "mute"}
            access="Toggle sound"
            action={() => {
              stop();
              set({ ...save, sound: !save.sound });
            }}
          />
        </View>
      </View>
    </>
  );
}

// The butterfly updates its caption on every move. Keep those updates out of
// the collection and only mount flowers on the selected page.
const HybridGallery = React.memo(function HybridGallery({
  crosses,
  hybrids,
  night,
  page,
  turn,
}: {
  crosses: number[];
  hybrids: number[];
  night: boolean;
  page: number;
  turn: (page: number) => void;
}) {
  const count = crosses.length + hybrids.length;
  if (!count) return null;
  const perPage = 8;
  const first = page * perPage;
  return (
    <>
      {count > perPage && (
        <View style={s.row}>
          <Btn
            icon="back"
            access="Previous hybrids"
            disabled={!page}
            action={() => turn(page - 1)}
          />
          <Text style={[s.text, { color: night ? t.paper : t.ink }]}>
            Hybrids {first + 1}–{Math.min(first + perPage, count)} of {count}
          </Text>
          <Btn
            icon="next"
            access="Next hybrids"
            disabled={first + perPage >= count}
            action={() => turn(page + 1)}
          />
        </View>
      )}
      <View style={s.row}>
        {Array.from({ length: Math.min(perPage, count - first) }, (_, i) => {
          const index = first + i;
          return (
            <Flower
              key={index}
              seed={crosses[index] ?? hybrids[index - crosses.length]}
              layer
            />
          );
        })}
      </View>
    </>
  );
});
