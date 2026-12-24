import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { endpoint, request } from "../services/remote";

// Deliberately outside account saves. A transfer, reinstall or change of
// environment must never enrol a new installation without consent.
const key = "bloom.retention.1." + endpoint;
type Entry = {
  token: string;
  status: "joining" | "active" | "erasing";
  cohort?: number;
  last?: number;
};
export type StudyState = Entry["status"] | "off" | "unavailable" | "finished";
let state: StudyState = "off";
let queue = Promise.resolve();
const listeners = new Set<() => void>();
export const readStudy = () => state;
export function subscribeStudy(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const day = () => Math.floor(Date.now() / 86400000);
function notify(value: StudyState) {
  state = value;
  listeners.forEach((l) => l());
}
// A restored database alone cannot opt another device into the study.
// iOS Keychain entries may survive uninstall, so require the local flag too.
// Keep the credential out of backed-up AsyncStorage on native devices.
const secureKey = (marker: string) => "bloom.study." + marker;
let marker: string | undefined;
async function read(): Promise<Entry | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    marker = undefined;
    return null;
  }
  const value = JSON.parse(raw);
  if (Platform.OS === "web") return value;
  if (
    typeof value.marker !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(value.marker)
  ) {
    // An unbound legacy enrollment needs fresh consent.
    await AsyncStorage.removeItem(key);
    marker = undefined;
    return null;
  }
  const stored = await SecureStore.getItemAsync(secureKey(value.marker));
  const secret = stored && JSON.parse(stored);
  if (!secret?.token || secret.endpoint !== endpoint) {
    await AsyncStorage.removeItem(key);
    marker = undefined;
    return null;
  }
  marker = value.marker;
  return { ...value, token: secret.token };
}
function show(entry: Entry | null) {
  notify(
    !entry
      ? "off"
      : entry.status === "active" && day() - entry.cohort! > 30
        ? "finished"
        : entry.status,
  );
}
async function write(entry: Entry | null) {
  if (!entry) {
    await AsyncStorage.removeItem(key);
    if (marker) await SecureStore.deleteItemAsync(secureKey(marker));
    marker = undefined;
  } else if (Platform.OS === "web") {
    await AsyncStorage.setItem(key, JSON.stringify(entry));
  } else {
    const { token, ...flags } = entry;
    if (!marker) {
      const id = randomUUID();
      await SecureStore.setItemAsync(
        secureKey(id),
        JSON.stringify({ token, endpoint }),
        { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
      );
      marker = id;
    }
    await AsyncStorage.setItem(key, JSON.stringify({ ...flags, marker }));
  }
  show(entry);
}
async function update(action: "join" | "erase" | "visit" | "reload") {
  const saved = await read();
  show(saved);
  if (action === "reload") return;
  if (action === "join") {
    if (saved && saved.status !== "joining") return;
    const token = saved?.token ?? randomUUID();
    await write({ status: "joining", token });
    const { cohort } = await request<{ cohort: number }>(
      "retention/join",
      "POST",
      undefined,
      { token },
    );
    if (!Number.isSafeInteger(cohort)) throw Error();
    await write({ status: "active", token, cohort, last: cohort });
    return;
  }
  if (!saved) return;
  const { token, status, cohort } = saved;
  if (action === "erase" || status === "erasing") {
    // Persist revocation before contacting the server, including offline.
    await write({ status: "erasing", token });
    await request("retention/erase", "POST", undefined, { token });
    await write(null);
    return;
  }
  if (status !== "active" || cohort === undefined) return;
  const age = day() - cohort;
  if (age >= 91) {
    await write(null);
    return;
  }
  if (![1, 7, 30].includes(age) || day() === saved.last) return;
  const response = await request<{ day: number } | { expired: true }>(
    "retention/visit",
    "POST",
    undefined,
    { token },
  );
  if ("expired" in response) await write(null);
  else if (Number.isSafeInteger(response.day))
    await write({ ...saved, last: response.day });
}
export function study(action: Parameters<typeof update>[0]) {
  // Avoid blocking local progress writes or competing with another browser tab.
  const result = queue.then(async () =>
    typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request(key, () => update(action))
      : update(action),
  );
  queue = result.catch(() => {});
  return result;
}
function visit() {
  if (AppState.currentState === "background") return;
  void study("visit").catch(() => {
    /* Retry on the next foreground or active interval. */
  });
}
void study("reload").then(visit, () => notify("unavailable"));
AppState.addEventListener("change", (s) => {
  if (s === "active") visit();
});
if (Platform.OS === "web" && typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === key)
      void study("reload").catch(() => notify("unavailable"));
  });
}
setInterval(() => {
  if (state === "active" || state === "erasing") visit();
}, 15 * 60000);
