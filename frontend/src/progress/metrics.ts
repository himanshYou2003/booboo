import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Platform } from "react-native";

import { request } from "../services/remote";
// Only submitSummary sends anything, and only on the explicit send action.
type Event =
  | "merge"
  | "slowFrame"
  | "challengeOpen"
  | "challengeComplete"
  | "garden"
  | "replay"
  | "firstLevel"
  | "firstMeadow"
  | "invitedStart";
type Diary = {
  enabled: boolean;
  first: number;
  returns: number[];
  counts: Partial<Record<Event, number>>;
  worst: number;
  rating?: number;
  sent?: boolean;
};
const key = "bloom.playtest.1";
const day = () => Math.floor(Date.now() / 86400000);
const blank = (): Diary => ({
  enabled: false,
  first: day(),
  returns: [],
  counts: {},
  worst: 0,
});
let diary = blank();
let timer: ReturnType<typeof setTimeout> | undefined;
let dirty = false;
function flush() {
  clearTimeout(timer);
  timer = undefined;
  if (!dirty) return;
  dirty = false;
  void AsyncStorage.setItem(key, JSON.stringify(diary)).catch(() => {
    dirty = true;
  });
}
function save() {
  dirty = true;
  timer ??= setTimeout(flush, 1500);
}
function visit() {
  const elapsed = day() - diary.first;
  if (
    diary.enabled &&
    [1, 7, 30].includes(elapsed) &&
    !diary.returns.includes(elapsed)
  ) {
    diary.returns.push(elapsed);
    save();
  }
}
export const readyDiary = AsyncStorage.getItem(key)
  .then((raw) => {
    if (raw) {
      const value = JSON.parse(raw);
      if (
        value?.enabled === true &&
        Number.isInteger(value.first) &&
        Array.isArray(value.returns) &&
        value.counts
      )
        diary = value;
    }
    visit();
  })
  .catch(() => {});
// A tab that missed a disable or a send must never resurrect the previous diary.
const listeners = new Set<() => void>();
export function observeDiary(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
if (Platform.OS === "web" && typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== key) return;
    let value: Diary | undefined;
    try {
      value = JSON.parse(event.newValue ?? "null");
    } catch {
      /* treat malformed data as disabled */
    }
    if (!value?.enabled || value.sent) {
      clearTimeout(timer);
      timer = undefined;
      dirty = false;
      diary =
        value?.sent &&
        value.enabled &&
        value.counts &&
        Array.isArray(value.returns)
          ? value
          : blank();
      listeners.forEach((listener) => listener());
    }
  });
}
AppState.addEventListener("change", (state) =>
  state === "active" ? visit() : flush(),
);
export function recordMetric(event: Event, value = 0) {
  if (!diary.enabled) return;
  diary.counts[event] = Math.min(1000000, (diary.counts[event] ?? 0) + 1);
  if (event === "merge")
    diary.worst = Math.max(diary.worst, Math.min(60000, Math.round(value)));
  save();
}
export function readDiary() {
  return { ...diary, counts: { ...diary.counts } };
}
export function toggleDiary() {
  diary = { ...blank(), enabled: !diary.enabled };
  dirty = true;
  flush();
}
export function rate(value: number) {
  if (diary.enabled) {
    diary.rating = value;
    save();
  }
}

let sending = false;
export async function submitSummary() {
  if (sending || !diary.enabled || diary.sent) return;
  const current = diary;
  const c = current.counts;
  const elapsed = day() - current.first;
  const age =
    elapsed >= 30 ? "30" : elapsed >= 7 ? "7" : elapsed >= 1 ? "1" : "0";
  sending = true;
  try {
    await request("playtests", "POST", undefined, {
      age,
      returns: [1, 7, 30].filter(
        (d) => d <= Number(age) && current.returns.includes(d),
      ),
      firstLevel: !!c.firstLevel,
      firstMeadow: !!c.firstMeadow,
      garden: Number(c.garden ?? 0),
      replay: Number(c.replay ?? 0),
      merge: Number(c.merge ?? 0),
      slowFrame: Number(c.slowFrame ?? 0),
      worst: Number(current.worst),
      challengeOpen: Number(c.challengeOpen ?? 0),
      challengeComplete: Number(c.challengeComplete ?? 0),
      invitedStart: Number(c.invitedStart ?? 0),
      rating: current.rating === undefined ? undefined : Number(current.rating),
    });
    if (current === diary) {
      current.sent = true;
      dirty = true;
      flush();
    }
  } finally {
    sending = false;
  }
}
