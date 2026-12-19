import type { insight } from "../../../engine/insight";
import { companionFor } from "../../../content/companions";
import { RoamingCompanion } from "../../../components/RoamingCompanion";
import type { Cue } from "../../../content/reactions";
import React, { useRef, useState } from "react";
import {
  View,
  Animated,
  Easing,
  Pressable,
  GestureResponderEvent,
  Platform,
  Text,
} from "react-native";
import { cells, label, matches, points, x, y } from "../../../engine/puzzle";
import { Puzzle } from "../../../content/catalog";
import { Butterfly, Flower } from "../../../components/art";
import { s } from "../../../components/controls";
import { Run, reconstruct } from "../../../progress/game";
import { Grass, Meadow, PairArrow } from "./Meadow";
import { Bloom, flight } from "./Bloom";
export function Board({
  p,
  run,
  size,
  hint,
  commit,
  reduced,
  pair,
  setBusy,
  celebrate,
  keyboardMove,
}: {
  p: Puzzle;
  run: Run;
  size: number;
  hint: number;
  commit: (c: number) => void;
  reduced: boolean;
  pair: number[];
  setBusy: (value: boolean) => void;
  celebrate: boolean;
  keyboardMove: React.RefObject<boolean>;
}) {
  const [hover, preview] = useState(-1),
    [destination, setDest] = useState(-1);
  const locked = useRef(false);
  const progress = useRef(new Animated.Value(0)).current;
  const { board, flowers } = reconstruct(p, run);
  const firstControl = useRef<View>(null);
  React.useEffect(() => {
    if (keyboardMove.current) {
      keyboardMove.current = false;
      firstControl.current?.focus();
    }
  }, [keyboardMove]);
  const unit = size / 5;
  const tutorial =
    p.key === "classic/0" && !run.path.length
      ? 2
      : p.key === "classic/0" && run.path.length === 1 && run.path[0] === 2
        ? 12
        : -1;
  const firstMove =
    tutorial >= 0 ? tutorial : cells.find((c) => matches(board, c));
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
    if (locked.current || !matches(board, c)) return;
    locked.current = true;
    if (reduced) return commit(c);
    progress.setValue(0);
    setBusy(true);
    setDest(c);
    Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      setBusy(false);
      if (finished) return commit(c);
      keyboardMove.current = false;
      locked.current = false;
      setDest(-1);
    });
  }
  React.useLayoutEffect(
    () => () => {
      progress.stopAnimation();
      setBusy(false);
    },
    [progress, setBusy],
  );
  const origin = useRef({ x: 0, y: 0 });
  function hit(e: GestureResponderEvent) {
    const a = Math.floor((e.nativeEvent.pageX - origin.current.x) / unit),
      b = Math.floor((e.nativeEvent.pageY - origin.current.y) / unit);
    return a >= 0 && a < 5 && b >= 0 && b < 5 ? a + b * 5 : -1;
  }
  const moving = destination >= 0;
  return (
    <View
      style={{
        width: size,
        height: size,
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
        <Meadow size={size} hint={hint} focus={focus} group={group} />
      </View>
      {cells.map((c) => {
        const occupied = !!(board & (1 << c)),
          legal = !!matches(board, c),
          inGroup = group.includes(c);
        const landing =
          celebrate &&
          !reduced &&
          !moving &&
          c === run.path[run.path.length - 1];
        return (
          <Pressable
            pointerEvents={Platform.OS === "web" ? "auto" : "none"}
            key={c}
            ref={c === firstMove ? firstControl : undefined}
            tabIndex={legal ? 0 : -1}
            onAccessibilityTap={() => choose(c)}
            accessibilityRole="button"
            accessibilityLabel={
              label(c) + (occupied ? " flower" : legal ? " merge" : " empty")
            }
            accessibilityState={{ disabled: !legal || moving }}
            onFocus={() => preview(c)}
            onBlur={() => preview(-1)}
            onHoverIn={() => preview(c)}
            onHoverOut={() => preview(-1)}
            onPress={Platform.OS === "web" ? undefined : () => choose(c)}
            accessible={true}
            accessibilityHint={
              p.target === c
                ? "Butterfly target"
                : legal
                  ? "Merge opposite flowers"
                  : undefined
            }
            {...(Platform.OS === "web"
              ? {
                  onKeyDown: (e: any) => {
                    if (
                      legal &&
                      !locked.current &&
                      !e.repeat &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      keyboardMove.current = true;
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
              zIndex: landing ? 4 : inGroup ? 3 : pair.includes(c) ? 2 : 1,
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
              {landing ? (
                <Bloom seed={flowers[c]} size={unit * 0.79} />
              ) : occupied ? (
                <Animated.View
                  style={
                    moving && inGroup
                      ? flight(
                          progress,
                          flowers[c],
                          x(focus) - x(c),
                          y(focus) - y(c),
                          unit,
                        )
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
                <Grass size={unit} legal={legal} focused={c === focus} />
              )}
              {pair.includes(c) && <PairArrow size={unit} />}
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
  );
}

export function PuzzleTip({
  tip,
  strategyTip,
  lastCell,
  pip,
  companion,
  cue,
  stage,
  reduced,
}: {
  tip: string;
  lastCell?: number;
  strategyTip: () => ReturnType<typeof insight>;
  pip: boolean;
  companion?: import("../../../content/companions").CompanionId;
  cue: Cue;
  stage: number;
  reduced: boolean;
}) {
  const [strategy, advise] = useState<string>();
  React.useEffect(() => advise(undefined), [tip, pip, stage]);
  return (
    <View
      style={[
        s.row,
        {
          flexDirection: "column",
          gap: 0,
          flexWrap: "nowrap",
          marginTop: 0,
          minHeight: 54,
          paddingHorizontal: 11,
          paddingVertical: 2,
          borderRadius: 19,
          width: "100%",
        },
      ]}
    >
      {pip && (
        <View style={{ width: "100%", height: 54 }}>
          <RoamingCompanion
            id={companion}
            size={40}
            reduced={reduced}
            cue={cue}
            target={
              lastCell !== undefined
                ? { x: x(lastCell) / 4, y: 0.15 + y(lastCell) * 0.17 }
                : { x: 0.5, y: 0.6 }
            }
            stage={stage}
            label={companionFor(companion).name + "’s strategy tip"}
            reading={!!strategy}
            onPress={() => {
              if (strategy) {
                advise(undefined);
                return "hello";
              }
              const { kind, tip } = strategyTip();
              advise(tip);
              return kind === "dead"
                ? "undo"
                : kind === "finish"
                  ? "merge"
                  : "hint";
            }}
          />
        </View>
      )}
      <Text
        accessibilityLiveRegion="polite"
        style={[s.text, { fontSize: 15, flexShrink: 1 }]}
      >
        {strategy && pip ? strategy : tip}
      </Text>
    </View>
  );
}
