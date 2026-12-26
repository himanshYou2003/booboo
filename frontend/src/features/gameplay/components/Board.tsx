import type { insight } from "../../../engine/insight";
import { companionFor } from "../../../content/companions";
import { RoamingCompanion } from "../../../components/RoamingCompanion";
import type { Cue } from "../../../content/reactions";
import React, { useRef, useState } from "react";
import {
  View,
  Pressable,
  GestureResponderEvent,
  Platform,
  Text,
} from "react-native";
import { cells, label, matches, points, x, y } from "../../../engine/puzzle";
import { Puzzle } from "../../../content/catalog";
import { Butterfly, Flower as FlowerArt } from "../../../components/art";
import { s } from "../../../components/controls";
import { Run, reconstruct } from "../../../progress/game";
import { Grass as GrassArt, Meadow, PairArrow } from "./Meadow";
import { CollisionLayer, type Shot } from "./CollisionLayer";
import { MergeQueue } from "./mergeQueue";
import { recordMetric } from "../../../progress/metrics";

const Flower = React.memo(FlowerArt);
const Grass = React.memo(GrassArt);
export function Board({
  p,
  opening,
  run,
  size,
  hint,
  commit,
  reduced,
  pair,
  keyboardMove,
}: {
  p: Puzzle;
  opening?: number;
  run: Run;
  size: number;
  hint: number;
  commit: (c: number) => void;
  reduced: boolean;
  pair: number[];
  keyboardMove: React.RefObject<boolean>;
}) {
  const [hover, preview] = useState(-1);
  const [shots, updateShots] = useState<(Shot | undefined)[]>([]);
  const { board, flowers } = React.useMemo(() => reconstruct(p, run), [p, run]);
  const [queue] = useState(() => new MergeQueue(board));
  const sequence = useRef(0);
  const firstControl = useRef<View>(null);
  React.useEffect(() => {
    if (keyboardMove.current) {
      keyboardMove.current = false;
      firstControl.current?.focus();
    }
  }, [keyboardMove, board]);
  const unit = size / 5;
  const tutorial =
    p.key === "classic/0" && !run.path.length
      ? 2
      : p.key === "classic/0" && run.path.length === 1 && run.path[0] === 2
        ? 12
        : -1;
  const firstMove =
    opening ??
    (tutorial >= 0 ? tutorial : cells.find((c) => matches(board, c)));
  const focus =
    opening ??
    (matches(board, hover)
      ? hover
      : hint >= 0
        ? hint
        : hint === -1
          ? tutorial
          : -1);
  const group = React.useMemo(
    () => points(matches(board, focus)),
    [board, focus],
  );
  function dispatch(c: number) {
    const started = performance.now();
    if (!reduced) {
      const sources = points(matches(board, c)).map((pos) => ({
        c: pos,
        seed: flowers[pos],
        layer: !!run.parents || run.path.includes(pos),
      }));
      const index = sequence.current++;
      const shot = { cell: c, index, seed: sources[0].seed, sources };
      updateShots((prev) => {
        const slots = prev.slice();
        slots[index % 2] = shot;
        return slots;
      });
    }
    commit(c);
    requestAnimationFrame(() => {
      // JS response sample, not a measurement of native GPU frame time.
      const elapsed = Math.round(performance.now() - started);
      recordMetric("merge", elapsed);
      if (elapsed > 33) recordMetric("slowFrame", elapsed);
    });
  }
  function choose(c: number) {
    preview(-1);
    if (opening !== undefined && c !== opening) return;
    // Legendary is a repeatable one-tap trial with no persistent board state.
    if (p.key === "fusion") {
      if (matches(board, c)) dispatch(c);
    } else if (queue.enqueue(c) !== undefined) dispatch(c);
  }
  const select = useRef(choose);
  React.useLayoutEffect(() => {
    select.current = choose;
  });
  React.useLayoutEffect(() => {
    preview(-1);
    const next = queue.reconcile(board);
    if (next !== undefined) dispatch(next);
  }, [board, queue]);
  const previousCount = useRef(run.path.length);
  React.useLayoutEffect(() => {
    if (run.path.length < previousCount.current || reduced) {
      updateShots((old) => (old.length ? [] : old));
    }
    previousCount.current = run.path.length;
  }, [run.path.length, reduced]);
  // The final touch replaces this board with the win screen. Suppress the
  // browser's follow-up mouse click so it cannot press a newly mounted button.
  const surface = useRef<View>(null);
  React.useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = surface.current as unknown as HTMLElement | null;
    const preventClick = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    node?.addEventListener("touchend", preventClick, { passive: false });
    return () => node?.removeEventListener("touchend", preventClick);
  }, []);
  const origin = useRef({ x: 0, y: 0 });
  function hit(e: GestureResponderEvent) {
    const a = Math.floor((e.nativeEvent.pageX - origin.current.x) / unit),
      b = Math.floor((e.nativeEvent.pageY - origin.current.y) / unit);
    return a >= 0 && a < 5 && b >= 0 && b < 5 ? a + b * 5 : -1;
  }
  return (
    <View
      ref={surface}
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
          legal = opening === undefined ? !!matches(board, c) : c === opening,
          inGroup = group.includes(c);
        return (
          <Cell
            key={c}
            c={c}
            unit={unit}
            control={c === firstMove ? firstControl : undefined}
            legal={legal}
            target={p.target === c}
            paired={pair.includes(c)}
            seed={occupied ? flowers[c] : undefined}
            layer={occupied && (!!run.parents || run.path.includes(c))}
            focused={c === focus}
            inGroup={inGroup}
            hovered={inGroup && hover === focus}
            select={select}
            preview={preview}
            keyboardMove={keyboardMove}
          />
        );
      })}
      {!reduced &&
        shots.map(
          (shot, index) =>
            shot && <CollisionLayer key={index} shot={shot} unit={unit} />,
        )}
    </View>
  );
}

type CellProps = {
  c: number;
  unit: number;
  control?: React.RefObject<View | null>;
  legal: boolean;
  target: boolean;
  paired: boolean;
  seed?: number;
  layer: boolean;
  focused: boolean;
  inGroup: boolean;
  hovered: boolean;
  select: React.RefObject<(cell: number) => void>;
  preview: (cell: number) => void;
  keyboardMove: React.RefObject<boolean>;
};

const Cell = React.memo(function Cell({
  c,
  unit,
  control,
  legal,
  target,
  paired,
  seed,
  layer,
  focused,
  inGroup,
  hovered,
  select,
  preview,
  keyboardMove,
}: CellProps) {
  const occupied = seed !== undefined;
  return (
    <Pressable
      pointerEvents={Platform.OS === "web" ? "auto" : "none"}
      ref={control}
      tabIndex={legal ? 0 : -1}
      onAccessibilityTap={() => select.current(c)}
      accessibilityRole="button"
      accessibilityLabel={
        label(c) + (occupied ? " flower" : legal ? " merge" : " empty")
      }
      accessibilityState={{ disabled: !legal }}
      onFocus={() => preview(c)}
      onBlur={() => preview(-1)}
      onHoverIn={() => preview(c)}
      onHoverOut={() => preview(-1)}
      onPress={Platform.OS === "web" ? undefined : () => select.current(c)}
      accessible={true}
      accessibilityHint={
        target
          ? "Butterfly target"
          : legal
            ? "Merge opposite flowers"
            : undefined
      }
      {...(Platform.OS === "web"
        ? {
            onKeyDown: (e: any) => {
              if (legal && !e.repeat && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                keyboardMove.current = true;
                select.current(c);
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
        zIndex: inGroup ? 3 : paired ? 2 : 1,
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
        {occupied ? (
          <View
            style={
              hovered ? { transform: [{ scale: 0.87 / 0.79 }] } : undefined
            }
          >
            <Flower seed={seed} layer={layer} size={unit * 0.79} />
          </View>
        ) : (
          <Grass size={unit} legal={legal} focused={focused} />
        )}
        {paired && <PairArrow size={unit} />}
        {target && (
          <View style={{ position: "absolute", right: 0, top: 0 }}>
            <Butterfly seed={4} size={unit * 0.46} />
          </View>
        )}
      </View>
    </Pressable>
  );
});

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
