import { Evolution } from "../features/living/GardenLife";
import React, { useState, useEffect, useRef, useContext } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { LivingCompanion, useExpressions } from "./LivingCompanion";
import {
  useCompanionMotion,
  type MotionEvent,
} from "../hooks/useCompanionMotion";
import type { Point } from "../content/roaming";
import type { Screen } from "../navigation/routes";
import { createCoach } from "../content/coach";
import type { Save } from "../progress/game";
import type { Cue } from "../content/reactions";
import type { CompanionId } from "../content/companions";
import { features } from "../features/living/landscape";
import { Flower } from "./art";
import Svg, { Path } from "react-native-svg";
import { t } from "./theme";

type Session = {
  firstName?: string;
  id?: CompanionId;
  reduced: boolean;
  enabled: boolean;
};
// The clock lives above the navigator. Each screen projects the same ongoing
// trip into its own unobstructed space, even when the previous view unmounts.
function useSession({ firstName, id, reduced, enabled }: Session) {
  const [foreground, setForeground] = useState(
    AppState.currentState !== "background",
  );
  const active = foreground && enabled;
  const [reaction, react] = useState<MotionEvent>({ cue: "hello" });
  const expression = useExpressions(active, reduced, id, reaction);
  const coach = React.useMemo(
    () => createCoach(Math.random, firstName),
    [firstName],
  );
  const motion = useCompanionMotion(
    id ?? "pip",
    active,
    reduced,
    reaction,
    ["sleep", "yawn", "sleepy"].includes(expression.frame.beat.mood),
  );
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setForeground(state === "active"),
    );
    return () => sub.remove();
  }, []);
  return { ...motion, coach, active, expression, react };
}
export const CompanionAction = React.createContext<
  (event: { cue: Cue }) => void
>(() => {});
const SessionContext = React.createContext<ReturnType<
  typeof useSession
> | null>(null);
export function CompanionSession({
  children,
  ...props
}: React.PropsWithChildren<Session>) {
  const state = useSession(props);
  return (
    <CompanionAction.Provider value={state.react}>
      <SessionContext.Provider value={state}>
        {children}
      </SessionContext.Provider>
    </CompanionAction.Provider>
  );
}
const Appearance = React.createContext({ tier: 0, accessory: 0, nickname: "" });
const Speech = React.createContext<string | null>(null);
const Reply = React.createContext<() => void>(() => {});
export function ScreenDialogue({
  screen,
  save,
  children,
}: React.PropsWithChildren<{ screen: Screen; save: Save }>) {
  const { active, coach, setTalking, landing } = useContext(SessionContext)!;
  const [speech, speak] = useState<string | null>(null);
  React.useLayoutEffect(() => {
    if (!speech) return;
    setTalking(true);
    return () => setTalking(false);
  }, [!!speech, setTalking]);
  const respond = useRef<() => void>(() => {});
  React.useLayoutEffect(() => {
    speak(null);
    if (!active) return;
    coach.observe(screen, save);
    let timer: ReturnType<typeof setTimeout>;
    function talk(tap = false) {
      clearTimeout(timer);
      // Let a directed trip finish before opening a speech bubble.
      const remaining = landing.current - Date.now();
      if (!tap && remaining > 0) {
        timer = setTimeout(talk, remaining + 80);
        return;
      }
      speak(coach.line(screen, save, tap));
      timer = setTimeout(
        () => {
          speak(null);
          timer = setTimeout(talk, 9000 + Math.random() * 19000);
        },
        2900 + Math.random() * 1300,
      );
    }
    respond.current = () => {
      if (screen === "game") {
        // Keep the instruction area quiet while the player reads the strategy.
        clearTimeout(timer);
        speak(null);
        timer = setTimeout(talk, 20000);
      } else talk(true);
    };
    const delay =
      screen === "win"
        ? 650
        : screen === "game"
          ? 10000
          : 3500 + Math.random() * 5500;
    timer = setTimeout(talk, delay);
    return () => {
      clearTimeout(timer);
      respond.current = () => {};
    };
  }, [active, coach, screen, save, landing]);
  const reply = React.useCallback(() => respond.current(), []);
  return (
    <Appearance.Provider
      value={{
        tier: features(save).tier,
        accessory: features(save).accessory,
        nickname: save.world?.nickname ?? "",
      }}
    >
      <Reply.Provider value={reply}>
        <Speech.Provider value={speech}>{children}</Speech.Provider>
      </Reply.Provider>
    </Appearance.Provider>
  );
}
export function VictoryMessage() {
  const message = useContext(Speech);
  return (
    <View
      pointerEvents="none"
      style={{ height: 38, alignItems: "center", justifyContent: "center" }}
    >
      {!!message && (
        <Text
          accessibilityLiveRegion="polite"
          numberOfLines={2}
          adjustsFontSizeToFit
          style={[
            styles.words,
            { maxWidth: "100%", fontSize: message.length > 45 ? 12 : 14 },
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}
export function MapInvitation({ caption = false }: { caption?: boolean }) {
  const invitation = useContext(Speech);
  if (caption && !invitation) return null;
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      style={{
        color: caption ? t.ink : t.paper,
        fontFamily: t.body,
        fontSize: 12,
        maxWidth: 58,
      }}
    >
      {invitation ?? "PLAY"}
    </Text>
  );
}
type Props = Omit<
  React.ComponentProps<typeof LivingCompanion>,
  "expression" | "onPress"
> & {
  vertical?: boolean;
  onPress?: () => Cue;
  reading?: boolean;
  target?: Point;
};
export function RoamingCompanion({
  vertical = false,
  reading = false,
  target,
  cue,
  stage,
  ...pet
}: Props) {
  const { pose, expression, react, setReading } = useContext(SessionContext)!;
  const speech = useContext(Speech);
  const reply = useContext(Reply);
  const [bounds, measure] = useState({ width: 0, height: 0 });
  const { tier, accessory, nickname } = useContext(Appearance);
  const box = Math.max(44, pet.size);
  const dx = Math.max(0, bounds.width - box),
    dy = Math.max(0, bounds.height - box);
  React.useLayoutEffect(() => {
    if (!reading) return;
    setReading(true);
    return () => setReading(false);
  }, [reading, setReading]);
  const last = useRef(stage);
  useEffect(() => {
    // Entering an ordinary screen (including a resumed puzzle) is not a new action.
    if (cue && last.current !== stage) react({ cue, target });
    last.current = stage;
  }, [cue, stage, react, target]);
  const movement = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx * (vertical ? pose.value.y : pose.value.x) },
      { translateY: dy * (vertical ? pose.value.x : pose.value.y) },
      { rotate: pose.value.tilt + "deg" },
    ],
  }));
  const body = useAnimatedStyle(() => ({
    transform: [
      { scaleY: pose.value.squash },
      { scaleX: 1 / Math.sqrt(pose.value.squash) },
    ],
  }));
  const ground = useAnimatedStyle(() => ({
    opacity: 0.08 + 0.15 * pose.value.y,
    transform: [
      { translateX: dx * pose.value.x },
      { scaleX: 0.56 + 0.44 * pose.value.y },
    ],
  }));
  const bubbleWidth = Math.min(170, dx / 2 - 2);
  const bubble = useAnimatedStyle(() => ({
    transform: [
      {
        translateX:
          dx * pose.value.x + (pose.value.x < 0.5 ? box + 2 : -bubbleWidth - 2),
      },
    ],
  }));
  return (
    <View
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      onLayout={({
        nativeEvent: {
          layout: { width, height },
        },
      }) =>
        measure((old) =>
          old.width === width && old.height === height
            ? old
            : { width, height },
        )
      }
    >
      {!vertical && dx > 90 && !reading && !pet.reduced && (
        <Pressable
          accessible={false}
          focusable={false}
          tabIndex={-1}
          testID="companion-path"
          style={StyleSheet.absoluteFill}
          onPress={({ nativeEvent, currentTarget }) => {
            const locationX =
              "clientX" in nativeEvent &&
              typeof nativeEvent.clientX === "number" &&
              "getBoundingClientRect" in currentTarget &&
              typeof currentTarget.getBoundingClientRect === "function"
                ? nativeEvent.clientX -
                  currentTarget.getBoundingClientRect().left
                : nativeEvent.locationX;
            if (!Number.isFinite(locationX)) return;
            const x = Math.max(0, Math.min(1, (locationX - box / 2) / dx));
            react({ cue: "hello", summoned: true, target: { x, y: 0.74 } });
          }}
        />
      )}
      {!vertical && dy >= 6 && (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: box * 0.17,
              bottom: 1,
              width: box * 0.66,
              height: 5,
              borderRadius: 6,
              backgroundColor: t.ink,
            },
            ground,
          ]}
        />
      )}
      {bounds.width > 0 && bounds.height > 0 && (
        <Animated.View
          pointerEvents="box-none"
          style={[{ position: "absolute", width: box, height: box }, movement]}
        >
          <Animated.View style={body}>
            {tier > 0 && (
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  width: box,
                  height: box,
                  borderRadius: box / 2,
                  backgroundColor: [
                    "transparent",
                    "#bef98155",
                    "#ff97c776",
                    "#ffdf77a6",
                    "#ffe865ca",
                  ][tier],
                  borderWidth: tier >= 3 ? 2 : 0,
                  borderColor: "#fffcdc",
                }}
              />
            )}
            <Evolution tier={tier} size={box} />
            <LivingCompanion
              {...pet}
              label={
                pet.label ?? (nickname ? "Play with " + nickname : undefined)
              }
              expression={expression}
              compact
              onPress={() => {
                react({ cue: pet.onPress?.() ?? "pet" });
                reply();
              }}
            />
            {accessory > 0 && (
              <View
                pointerEvents="none"
                style={{ position: "absolute", top: 0, left: box * 0.12 }}
              >
                {accessory === 2 ? (
                  <Flower seed={2} size={box * 0.36} />
                ) : (
                  <Svg width={box * 0.4} height={box * 0.4} viewBox="0 0 25 25">
                    <Path
                      d={
                        accessory === 1
                          ? "M12 12Q-6 -3 3 21L12 15Q32 28 22 6Z"
                          : "M2 4L8 10L13 2L18 10L23 4L20 20H5Z"
                      }
                      fill={accessory === 1 ? "#fa6580" : "#ffe45c"}
                      stroke="#723823"
                      strokeWidth={2}
                    />
                  </Svg>
                )}
              </View>
            )}
          </Animated.View>
        </Animated.View>
      )}
      {!reading && speech && !vertical && bubbleWidth >= 88 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.bubble,
            {
              width: bubbleWidth,
              paddingHorizontal: bubbleWidth < 130 ? 3 : 6,
              top: (bounds.height - 44) / 2,
            },

            bubble,
          ]}
        >
          <Text
            accessibilityLiveRegion="polite"
            numberOfLines={3}
            adjustsFontSizeToFit
            style={[
              styles.words,
              (bubbleWidth < 130 || speech.length > 32) && {
                fontSize: bubbleWidth < 130 && speech.length > 22 ? 10 : 11,
                lineHeight: 13,
              },
            ]}
          >
            {speech}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  bubble: {
    position: "absolute",
    minHeight: 32,
    maxHeight: 44,
    paddingVertical: 2,
    borderRadius: 16,
    borderBottomLeftRadius: 5,
    justifyContent: "center",
    backgroundColor: t.paper,
    borderColor: t.forest,
    borderWidth: 1.3,
  },
  words: {
    fontFamily: t.body,
    fontSize: 13,
    color: t.ink,
    textAlign: "center",
  },
});
