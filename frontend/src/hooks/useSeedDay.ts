import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { today } from "../content/catalog";

// One clock for all visible panels. A foreground refresh catches a suspended
// midnight timer. The minute cap also picks up manual clock adjustments.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let appState: ReturnType<typeof AppState.addEventListener> | undefined;
function refresh() {
  clearTimeout(timer);
  if (AppState.currentState !== "background" && listeners.size) {
    const untilMidnight = 86400000 - (Date.now() % 86400000);
    timer = setTimeout(refresh, Math.min(60000, untilMidnight));
  }
  for (const notify of listeners) notify();
}
function subscribe(notify: () => void) {
  listeners.add(notify);
  if (listeners.size === 1) {
    appState = AppState.addEventListener("change", refresh);
    refresh();
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      clearTimeout(timer);
      appState?.remove();
    }
  };
}
export function useSeedDay() {
  return useSyncExternalStore(subscribe, today, today);
}
