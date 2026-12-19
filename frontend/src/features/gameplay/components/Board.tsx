import React, { useRef, useState } from "react";
import {
  View,
  Animated,
  Pressable,
  GestureResponderEvent,
  Platform,
  Text,
} from "react-native";
import { Svg, Line } from "react-native-svg";
import { cells, label, matches, points, x, y } from "../../../engine/puzzle";
import { Puzzle } from "../../../content/catalog";
import { Butterfly, Flower, Pip } from "../../../components/art";
import { s } from "../../../components/controls";
import { Run, reconstruct } from "../../../progress/game";
export function Board({
  p,
  run,
  size,
  hint,
  commit,
  tip,
  reduced,
  pip,
  pair,
}: {
  p: Puzzle;
  run: Run;
  size: number;
  hint: number;
  commit: (c: number) => void;
  tip: string;
  reduced: boolean;
  pip: boolean;
  pair: number[];
}) {
  const [hover, preview] = useState(-1),
    [destination, setDest] = useState(-1);
  const [strategy, advise] = useState(false);
  const bloom = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (reduced || !run.path.length) return;
    const anim = Animated.timing(bloom, {
      toValue: 1,
      duration: 520,
      useNativeDriver: Platform.OS !== "web",
    });
    anim.start();
    return () => anim.stop();
  }, [bloom, reduced, run.path.length]);
  const progress = useRef(new Animated.Value(0)).current;
  const { board, flowers } = reconstruct(p, run);
  const unit = size / 5,
    secret = p.mode === "secret";
  const tutorial =
    p.key === "classic/0" && !run.path.length
      ? 2
      : p.key === "classic/0" && run.path.length === 1 && run.path[0] === 2
        ? 12
        : -1;
  const focus =
    destination >= 0
      ? destination
      : matches(board, hover)
        ? hover
        : hint >= 0
          ? hint
          : hint === -1
            ? tutorial
            : -1;
  const group = points(matches(board, focus));
  function choose(c: number) {
    preview(-1);
    if (destination >= 0 || !matches(board, c)) return;
    if (reduced) return commit(c);
    progress.setValue(0);
    setDest(c);
    Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      if (finished) {
        setDest(-1);
        commit(c);
      }
    });
  }
  React.useEffect(() => () => progress.stopAnimation(), [progress]);
  const origin = useRef({ x: 0, y: 0 });
  function hit(e: GestureResponderEvent) {
    const a = Math.floor((e.nativeEvent.pageX - origin.current.x) / unit),
      b = Math.floor((e.nativeEvent.pageY - origin.current.y) / unit);
    return a >= 0 && a < 5 && b >= 0 && b < 5 ? a + b * 5 : -1;
  }
  const moving = destination >= 0;
  return (
    <>
      <View
        style={{
          width: size,
          height: size,
          backgroundColor: secret ? "#194737" : undefined,
          borderRadius: 19,
        }}
        onStartShouldSetResponder={() => true}
        onStartShouldSetResponderCapture={() => true}
        onResponderGrant={(e) => {
          const t = e.nativeEvent;
          const rect = (e.currentTarget as any).getBoundingClientRect?.();
          origin.current = rect
            ? { x: rect.left, y: rect.top }
            : { x: t.pageX - t.locationX, y: t.pageY - t.locationY };
          preview(hit(e));
        }}
        onResponderTerminationRequest={() => false}
        onResponderMove={(e) => preview(hit(e))}
        onResponderRelease={(e) => choose(hit(e))}
        onResponderTerminate={() => preview(-1)}
      >
        <View
          pointerEvents="none"
          style={{ position: "absolute", width: size, height: size }}
        >
          {hint <= -10 && (
            <View
              style={{
                position: "absolute",
                top: (-10 - hint) * unit,
                width: size,
                height: unit,
                borderRadius: 24,
                backgroundColor: "#f9de8550",
              }}
            />
          )}
          <Svg width={size} height={size}>
            {group
              .filter((c) => c < focus)
              .map((c) => (
                <Line
                  key={c}
                  x1={(x(c) + 0.5) * unit}
                  y1={(y(c) + 0.5) * unit}
                  x2={(2 * x(focus) - x(c) + 0.5) * unit}
                  y2={(2 * y(focus) - y(c) + 0.5) * unit}
                  stroke="#73ab77"
                  strokeWidth={2.5}
                  strokeDasharray="4 6"
                />
              ))}
          </Svg>
        </View>
        {cells.map((c) => {
          const occupied = !!(board & (1 << c)),
            legal = !!matches(board, c),
            inGroup = group.includes(c);
          const dot = legal ? 11 : 8;
          const slide = (delta: number) =>
            progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, delta * unit],
            });
          return (
            <Pressable
              pointerEvents={Platform.OS === "web" ? "auto" : "none"}
              key={c}
              accessibilityRole="button"
              accessibilityLabel={
                label(c) + (occupied ? " flower" : legal ? " merge" : " empty")
              }
              onHoverIn={() => preview(c)}
              onHoverOut={() => preview(-1)}
              onAccessibilityTap={() => choose(c)}
              accessible={true}
              accessibilityHint={legal ? "Merge opposite flowers" : undefined}
              {...(Platform.OS === "web"
                ? {
                    onKeyDown: (e: any) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(c);
                      }
                    },
                  }
                : {})}
              style={{
                position: "absolute",
                top: y(c) * unit,
                left: x(c) * unit,
                width: unit,
                height: unit,
                alignItems: "center",
                justifyContent: "center",
                zIndex: inGroup ? 3 : 1,
                cursor: legal ? "pointer" : "auto",
              }}
            >
              <View
                pointerEvents="none"
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  width: unit,
                  height: unit,
                }}
              >
                {pair.includes(c) && (
                  <View
                    style={{
                      position: "absolute",
                      width: unit * 0.95,
                      height: unit * 0.95,
                      borderRadius: 100,
                      borderWidth: 2,
                      borderColor: "#ca891c",
                      borderStyle: "dashed",
                    }}
                  />
                )}
                {!reduced &&
                  c === run.path[run.path.length - 1] &&
                  Array.from({ length: 8 }, (_, i) => (
                    <Animated.View
                      key={i}
                      style={{
                        position: "absolute",
                        width: 7,
                        height: 7,
                        backgroundColor: "#f4b628",
                        borderRadius: 8,
                        opacity: bloom.interpolate({
                          inputRange: [0, 0.42, 1],
                          outputRange: [0, 1, 0],
                        }),
                        transform: [
                          {
                            translateX: bloom.interpolate({
                              inputRange: [0, 1],
                              outputRange: [
                                0,
                                Math.cos((i * Math.PI) / 4) * unit * 0.61,
                              ],
                            }),
                          },
                          {
                            translateY: bloom.interpolate({
                              inputRange: [0, 1],
                              outputRange: [
                                0,
                                Math.sin((i * Math.PI) / 4) * unit * 0.61,
                              ],
                            }),
                          },
                        ],
                      }}
                    />
                  ))}
                {c === focus && (
                  <View
                    style={{
                      position: "absolute",
                      width: unit * 0.6,
                      height: unit * 0.6,
                      borderRadius: 99,
                      backgroundColor: "#d9efc6",
                      borderColor: "#65a360",
                      borderWidth: 2.5,
                      boxShadow: "0 0 0 5px #8abd6930",
                    }}
                  />
                )}
                {occupied ? (
                  <Animated.View
                    style={
                      moving && inGroup
                        ? {
                            transform: [
                              { translateX: slide(x(focus) - x(c)) },
                              { translateY: slide(y(focus) - y(c)) },
                            ],
                          }
                        : undefined
                    }
                  >
                    <Flower
                      seed={flowers[c]}
                      layer={!!run.parents || run.path.includes(c)}
                      size={unit * (inGroup && hover === focus ? 0.87 : 0.79)}
                    />
                  </Animated.View>
                ) : (
                  <View
                    style={{
                      width: dot,
                      height: dot,
                      borderRadius: 8,
                      backgroundColor: secret
                        ? legal
                          ? "#fff5be"
                          : "#85ac97"
                        : legal
                          ? "#679378"
                          : "#cdd7bf",
                    }}
                  />
                )}
                {p.target === c && (
                  <View style={{ position: "absolute", right: 0, top: 0 }}>
                    <Butterfly seed={4} size={unit * 0.46} />
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View
        style={[
          s.row,
          {
            flexWrap: "nowrap",
            backgroundColor: "#ebf2dc",
            paddingHorizontal: 11,
            paddingVertical: 7,
            borderRadius: 19,
            width: "100%",
          },
        ]}
      >
        {pip && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Pip’s strategy tip"
            hitSlop={5}
            onPress={() => advise(!strategy)}
          >
            <Pip />
          </Pressable>
        )}
        <Text
          accessibilityLiveRegion="polite"
          style={[s.text, { fontSize: 15, flexShrink: 1 }]}
        >
          {strategy && pip
            ? "Check where the new flower will land. Will it have a partner?"
            : tip}
        </Text>
      </View>
    </>
  );
}
