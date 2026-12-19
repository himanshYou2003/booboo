import { usePulse } from "../../../hooks/usePulse";
import { meadowTints } from "../../../components/theme";
import { Sky } from "../components/Sky";
import React, { useState, useRef, useEffect } from "react";
import { Animated, View, Text, Pressable, Platform } from "react-native";
import { Save, mix, Bloom } from "../../../progress/game";
import { campaign, meadow, puzzle, Puzzle } from "../../../content/catalog";
import { label, x, y } from "../../../engine/puzzle";
import { Butterfly, Flower, name, Icon } from "../../../components/art";
import { Btn, s } from "../../../components/controls";
import { play } from "../../../platform/audio";
export function Garden({
  save,
  set,
  start,
  width,
  reduced,
  showDetails,
  treasure,
  go,
}: {
  treasure: boolean;
  go: (s: "garden" | "treasures" | "collection" | "discoveries") => void;
  showDetails: (v: { p: Puzzle; b: Bloom }) => void;
  save: Save;
  set: (v: Save) => void;
  start: (p: Puzzle) => void;
  width: number;
  reduced: boolean;
}) {
  const n = save.order.length;
  const [page, turn] = useState(
    Math.max(0, Math.floor(save.order.indexOf(save.current.i) / 10)),
  );
  const plants = save.order
    .slice(page * 10, page * 10 + 10)
    .map((i) => campaign[i]);
  const [selected, select] = useState(-1),
    [variant, show] = useState(0),
    [parent, pick] = useState(-1);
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
  const entry = (i: number) => save.records[plants[i].key];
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
  function perform(queue: number[], alternate?: Bloom, closing = false) {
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
        b = alternate ?? flower(i),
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
            (plants[i].i + 1) +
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
    if (!plants[i]) return;
    if (treasure) {
      if (parent < 0 || parent === i) return pick(parent === i ? -1 : i);
      const seed = mix(
        flower(Math.min(parent, i)).seed,
        flower(Math.max(parent, i)).seed,
      );
      set({
        ...save,
        crosses: [seed, ...save.crosses.filter((v) => v !== seed)],
      });
      pick(-1);
      return;
    }
    select(i);
    show(0);
    perform([i]);
  }
  const secret = puzzle("secret", page);
  function rise() {
    stop();
    if (reduced) return start(secret);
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
  const tint = meadowTints[page % meadowTints.length];

  return (
    <>
      <View
        style={[s.panel, { width, borderTopWidth: 5, borderTopColor: tint }]}
      >
        <Text style={s.heading}>{treasure ? "Treasures" : meadow(page)}</Text>
        <Text style={s.text}>
          {flight?.caption ??
            (treasure
              ? "Choose two flowers to cross."
              : n
                ? "Tap a flower to hear its journey."
                : "Solve a Classic level to plant your first flower.")}
        </Text>
        {n > 10 && (
          <View style={s.row}>
            {Array.from({ length: Math.ceil(n / 10) }, (_, i) => (
              <Btn
                key={i}
                title={String(i + 1)}
                active={page === i}
                action={() => {
                  stop();
                  turn(i);
                  select(-1);
                  pick(-1);
                }}
              />
            ))}
          </View>
        )}
      </View>
      <View
        style={{
          width,
          height: 365,
          borderRadius: 45,
          backgroundColor: tint + "23",
        }}
      >
        <Sky
          count={n}
          width={width}
          night={save.night}
          reduced={reduced}
          finale={finale ? plants.map((_, i) => flower(i).seed) : []}
        />
        {Array.from({ length: 10 }, (_, i) => (
          <Pressable
            key={i}
            disabled={!plants[i]}
            onPress={() => tap(i)}
            accessibilityLabel={plants[i]?.title ?? "Sprout"}
            style={{
              position: "absolute",
              alignItems: "center",
              left: (i % 5) * w,
              top: 162 + Math.floor(i / 5) * 87,
              width: w,
              height: 88,
              justifyContent: "flex-end",
              backgroundColor: parent === i ? "#fff8" : "transparent",
              borderRadius: 35,
            }}
          >
            <View style={{ position: "absolute", bottom: 9 }}>
              <Icon
                icon="garden"
                size={40}
                color={plants[i] ? "#285d34" : "#e0f7ae"}
              />
            </View>
            {plants[i] && (
              <>
                <Animated.View
                  style={{
                    transform: [
                      {
                        translateY: lift.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -140 - (i % 4) * 21],
                        }),
                      },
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
                  <Flower layer seed={flower(i).seed} size={Math.min(w, 58)} />
                </Animated.View>
                <Text
                  style={[
                    s.text,
                    {
                      backgroundColor: "#fffdee",
                      borderRadius: 15,
                      paddingHorizontal: 9,
                      fontSize: 14,
                    },
                  ]}
                >
                  {plants[i].i + 1}
                </Text>
              </>
            )}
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
      <View style={[s.panel, { width }]}>
        {selected >= 0 && !treasure && (
          <>
            <Text style={s.heading}>
              {name(entry(selected).flowers[variant].seed)}
            </Text>
            <Text style={s.text}>
              Best {entry(selected).best} ·{" "}
              {entry(selected).flowers[variant].path.map(label).join(" → ")}
            </Text>
            <View style={s.row}>
              {entry(selected).flowers.map((b, i) => (
                <Btn
                  key={i}
                  active={i === variant}
                  action={() => {
                    show(i);
                    perform([selected], b);
                  }}
                >
                  <Flower seed={b.seed} layer size={38} />
                </Btn>
              ))}
              <Btn
                title="Details"
                action={() =>
                  showDetails({
                    p: plants[selected],
                    b: entry(selected).flowers[variant],
                  })
                }
              />
              <Btn
                title="Replay level"
                action={() => start(plants[selected])}
              />
            </View>
          </>
        )}
        {treasure && (
          <View style={s.row}>
            {[
              ...save.crosses,
              ...Object.entries(save.records)
                .filter(([key]) => /^(weekly|secret)/.test(key))
                .map(([, v]) => v.flowers[0].seed),
            ].map((seed, i) => (
              <Flower key={i} seed={seed} layer />
            ))}
          </View>
        )}
        <View style={s.row}>
          {!treasure && (
            <>
              <Btn title="Collection" action={() => go("collection")} />
              <Btn title="Discoveries" action={() => go("discoveries")} />
            </>
          )}
          {flight || finale ? (
            <Btn title="Stop" action={stop} />
          ) : (
            n >= 5 && (
              <Btn
                title="Play garden"
                action={() => perform(plants.map((_, i) => i))}
              />
            )
          )}
          {n >= 60 && !flight && !finale && (
            <Btn
              title="Play finale"
              action={() =>
                perform(
                  plants.map((_, i) => i),
                  undefined,
                  true,
                )
              }
            />
          )}
          {plants.length >= (page ? 10 : 5) && (
            <Btn
              title={
                save.records[secret.key] ? "Secret bloom" : "Secret Garden"
              }
              active
              style={{ backgroundColor: "#7747a1" }}
              action={rise}
            />
          )}
          {n >= 2 && (
            <Btn
              title={treasure ? "Meadow" : "Treasures"}
              action={() => {
                go(treasure ? "garden" : "treasures");
                pick(-1);
              }}
            />
          )}
          {n >= 3 && (
            <Btn
              title={save.night ? "Sunrise" : "Moonlight"}
              action={() => set({ ...save, night: !save.night })}
            />
          )}
          {n >= 3 && (
            <Btn
              title={
                ["🐝", "🐞", "🐌", "🐸"][(new Date().getDate() + page) % 4]
              }
              access="Garden visitor"
              action={() =>
                perform([(new Date().getDate() + page) % plants.length])
              }
            />
          )}
          <Btn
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
