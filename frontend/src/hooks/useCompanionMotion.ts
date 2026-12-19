import { useEffect, useRef, useState } from "react";
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { createPlanner, type Intent } from "../content/locomotion";
import type { Point } from "../content/roaming";
import type { Cue } from "../content/reactions";
import type { CompanionId } from "../content/companions";

export type MotionEvent = { cue: Cue; target?: Point; summoned?: boolean };
const neutral = { x: 0.5, y: 0.5, tilt: 0, squash: 1 };

// The session owns the path. A view only projects it into its available room.
export function useCompanionMotion(
  id: CompanionId,
  active: boolean,
  reduced: boolean,
  event: MotionEvent,
  sleeping: boolean,
) {
  const [plan] = useState(() => createPlanner());
  const [reading, setReading] = useState(false);
  const [talking, setTalking] = useState(false);
  const paused = reading || talking || sleeping;
  const seen = useRef(event);
  const landing = useRef(0);
  const after = useRef(0);
  const playful = useRef(false);
  const lastInteraction = useRef(Date.now());
  const path = useSharedValue([neutral]);
  const phase = useSharedValue(0);
  // One UI-thread clock keeps the body's lean and landing in sync with its feet.
  const pose = useDerivedValue(() => {
    const frames = path.value;
    const cursor = phase.value * (frames.length - 1);
    const i = Math.floor(cursor),
      fraction = cursor - i;
    const a = frames[i],
      b = frames[i + 1] ?? a;
    return {
      x: a.x + (b.x - a.x) * fraction,
      y: a.y + (b.y - a.y) * fraction,
      tilt: a.tilt + (b.tilt - a.tilt) * fraction,
      squash: a.squash + (b.squash - a.squash) * fraction,
    };
  });
  useEffect(() => () => cancelAnimation(phase), [phase]);
  useEffect(() => {
    const fresh = seen.current !== event;
    seen.current = event;
    if (!active || reduced) {
      cancelAnimation(phase);
      landing.current = after.current = 0;
      playful.current = false;
      path.value = [{ ...neutral, x: pose.value.x, y: pose.value.y }];
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    function travel(intent: Intent, target?: Point, wait = 0) {
      const { x, y } = pose.value;
      const trip = plan(id, { x, y }, intent, target);
      phase.value = 0;
      path.value = trip.frames;
      phase.value = withTiming(1, {
        duration: trip.duration,
        easing: Easing.linear,
      });
      const directed = intent !== "explore" && intent !== "restless";
      landing.current = directed ? Date.now() + trip.duration : 0;
      after.current = Date.now() + trip.duration + Math.max(wait, trip.pause);
      if (!paused)
        timer = setTimeout(wander, trip.duration + Math.max(wait, trip.pause));
    }
    function wander() {
      if (playful.current) {
        playful.current = false;
        travel("play");
        return;
      }
      const idle = Date.now() - lastInteraction.current;
      travel(idle > 16000 && Math.random() < 0.55 ? "restless" : "explore");
    }
    const { x, y } = pose.value;
    const settle = () => {
      cancelAnimation(phase);
      landing.current = after.current = 0;
      path.value = [{ ...neutral, x, y }];
    };
    if (fresh) {
      lastInteraction.current = Date.now();
      playful.current = event.cue === "pet";
    }
    // A change of expression or a pause can postpone idle exploration, but
    // should not leave a requested approach or celebration half-finished.
    if (!fresh && landing.current > Date.now()) {
      if (!paused)
        timer = setTimeout(wander, Math.max(0, after.current - Date.now()));
      return () => clearTimeout(timer);
    }
    if (fresh && event.summoned) {
      travel("approach", event.target, 1400);
    } else if (
      fresh &&
      (reading || event.cue === "hint" || event.cue === "stuck")
    ) {
      travel("approach", { x: 0.13, y: 0.65 }, 2600);
    } else if (fresh && event.cue === "win") {
      travel("celebrate", { x: 0.8, y: 0.45 }, 2000);
    } else if (fresh && event.target) {
      travel("follow", event.target, 950);
    } else {
      settle();
      if (!paused) {
        if (playful.current) wander();
        else timer = setTimeout(wander, 350 + Math.random() * 850);
      }
    }
    return () => clearTimeout(timer);
  }, [id, active, reduced, event, paused, reading, path, phase, pose, plan]);
  return { pose, setReading, setTalking, landing };
}
