import { useEffect, useRef } from "react";
import { Animated, Platform } from "react-native";

export function usePulse(enabled: boolean, duration: number) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) {
      progress.setValue(0);
      return;
    }
    const leg = (toValue: number) =>
      Animated.timing(progress, {
        toValue,
        duration,
        useNativeDriver: Platform.OS !== "web",
      });
    const loop = Animated.loop(Animated.sequence([leg(1), leg(0)]));
    loop.start();
    return () => loop.stop();
  }, [duration, enabled, progress]);
  return progress;
}
