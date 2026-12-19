import React, { useEffect, useState, useRef } from "react";
import { Animated, Easing, Platform, Pressable, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Companion } from "./Companion";
import { companionFor, CompanionId } from "../content/companions";
import {
  Accent,
  Beat,
  Cue,
  gestures,
  pools,
  Routine,
  routines,
} from "../content/reactions";

const accents: Record<Accent, [string, string]> = {
  heart: ["#ff5384", "M12 21L3 12C-2 4 7 -1 12 6C17 -1 26 4 21 12Z"],
  spark: ["#ffe765", "M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z"],
  note: ["#a779ff", "M9 4L21 1V15A4 4 0 1 1 18 11V6L12 8V18A5 4 0 1 1 9 14Z"],
  drop: ["#68deff", "M12 2Q26 21 12 22Q-2 21 12 2Z"],
  sleep: ["#b8a4ff", "M4 4H20V8L10 16H20V20H4V16L14 8H4Z"],
  idea: ["#ffdf44", "M8 17C-8 -3 32 -3 16 17ZM9 20H15V22H9Z"],
  leaf: ["#a4ed65", "M4 20Q-1 4 21 2Q21 24 4 20L16 8Z"],
};
function Flourish({
  kind,
  size,
  progress,
}: {
  kind: Accent;
  size: number;
  progress: Animated.Value;
}) {
  const [fill, d] = accents[kind];
  return (
    <>
      {[1, -1].map((side) => {
        const unit = size * (side === 1 ? 0.36 : 0.25);
        return (
          <Animated.View
            key={side}
            style={{
              position: "absolute",
              left: size * (side === 1 ? 0.68 : 0.05),
              top: size * (kind === "drop" ? 0.48 : 0.24),
              opacity: progress.interpolate({
                inputRange: [0, 0.25, 0.7, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                { translateX: Animated.multiply(progress, side * size * 0.14) },
                {
                  translateY: Animated.multiply(
                    progress,
                    size * (kind === "drop" ? 0.4 : side === 1 ? -0.48 : -0.31),
                  ),
                },
                { rotate: side === 1 ? "12deg" : "-18deg" },
              ],
            }}
          >
            <Svg width={unit} height={unit} viewBox="0 0 24 24">
              <Path
                d={d}
                fill={fill}
                stroke="#4b3950"
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        );
      })}
    </>
  );
}
function Pose({
  id,
  size,
  beat,
  compact,
  started,
}: {
  id?: CompanionId;
  size: number;
  beat: Beat;
  compact: boolean;
  started: number;
}) {
  // The session keeps the beat's start time across screen mounts.
  const progress = useRef(new Animated.Value(0)).current;
  React.useLayoutEffect(() => {
    const elapsed = Math.max(0, Date.now() - started);
    progress.setValue(Math.min(1, elapsed / beat.ms));
    if (elapsed >= beat.ms) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: beat.ms - elapsed,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, started, beat]);
  const frames = [
    [0, 0, 0, 1],
    ...gestures[beat.gesture],
    [0, 0, beat.gesture === "spin" ? 360 : 0, 1],
  ];
  const inputRange = frames.map((_, i) => i / (frames.length - 1));
  const value = (index: number, scale = 1) =>
    progress.interpolate({
      inputRange,
      outputRange: frames.map((f) => f[index] * scale),
    });
  return (
    <>
      <Animated.View
        style={{
          transform: [
            { translateX: value(0, size / 100) },
            { translateY: value(1, -size * (compact ? 0.004 : 0.01)) },
            {
              rotate: progress.interpolate({
                inputRange,
                outputRange: frames.map((f) => f[2] + "deg"),
              }),
            },
            { scaleY: value(3) },
            {
              scaleX: progress.interpolate({
                inputRange,
                outputRange: frames.map((f) => 1 / Math.sqrt(f[3])),
              }),
            },
          ],
        }}
      >
        <Companion id={id} size={size} mood={beat.mood} />
      </Animated.View>
      {beat.accent && (
        <Flourish kind={beat.accent} size={size} progress={progress} />
      )}
    </>
  );
}

type Props = {
  id?: CompanionId;
  size: number;
  reduced: boolean;
  cue?: Cue;
  stage?: number;
  compact?: boolean;
  onPress?: () => void;
  label?: string;
};
const rest: Beat = {
  mood: "smile",
  gesture: "breathe",
  ms: 1600,
  accent: undefined,
};
type Reaction = { cue: Cue };
export function useExpressions(
  active: boolean,
  reduced: boolean,
  id: CompanionId | undefined,
  reaction: Reaction,
) {
  const [frame, show] = useState<{ beat: Beat; started: number }>({
    beat: rest,
    started: Date.now(),
  });
  const idle = useRef<Routine[]>([]);
  const previous = useRef<Routine | null>(null);
  const paused = useRef(false);

  useEffect(() => {
    if (!active) {
      paused.current = true;
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    function choose(event: Cue) {
      if (event === "idle") {
        if (!idle.current.length) idle.current = [...pools.idle];
        return idle.current.splice(
          Math.floor(Math.random() * idle.current.length),
          1,
        )[0];
      }
      const pool = pools[event].filter((r) => r !== previous.current);
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function display(beat: Beat) {
      show({ beat, started: Date.now() });
    }
    function perform(event: Cue) {
      const name = choose(event);
      previous.current = name;
      const sequence = routines[name];
      let index = 0;
      function next() {
        const beat = sequence[index++];
        if (!beat) {
          display(rest);
          if (!reduced)
            timer = setTimeout(
              () => perform("idle"),
              rest.ms + Math.random() * 1400,
            );
          return;
        }
        display(beat);
        timer = setTimeout(next, beat.ms);
      }
      if (reduced) {
        display(sequence[0]);
        timer = setTimeout(() => display(rest), 1500);
      } else next();
    }
    if (paused.current) {
      paused.current = false;
      display(rest);
      if (!reduced) timer = setTimeout(() => perform("idle"), rest.ms);
    } else perform(reaction.cue);
    return () => clearTimeout(timer);
  }, [active, reaction, id, reduced]);
  return { frame, active };
}
export function LivingCompanion({
  id,
  size,
  reduced,
  compact = false,
  label,
  onPress,
  expression,
}: Props & { expression: ReturnType<typeof useExpressions> }) {
  const { frame, active } = expression;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? "Play with " + companionFor(id).name}
      onPress={onPress}
      style={{
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View pointerEvents="none" style={{ width: size, height: size }}>
        {reduced || !active ? (
          <Companion id={id} size={size} mood={frame.beat.mood} />
        ) : (
          <Pose
            started={frame.started}
            id={id}
            size={size}
            beat={frame.beat}
            compact={compact}
          />
        )}
      </View>
    </Pressable>
  );
}
