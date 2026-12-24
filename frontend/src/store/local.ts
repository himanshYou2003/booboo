import AsyncStorage from "@react-native-async-storage/async-storage";
import { endpoint } from "../config/environment";

// Preserve the original guest keys across app updates.
export const localKey = (name?: string) =>
  name ? "bloom.save." + endpoint + "." + name : "bloom.native.1";
export const journalKey = (name?: string) =>
  name ? "bloom.journal." + endpoint + "." + name : "bloom.journal.guest";
export const revisionKey = (name: string) => localKey(name) + ".revision";
export const profileKey = "bloom.profile." + endpoint;
export const generationKey = "bloom.guest.generation";
let generation: string | null = null;
export async function beginGuest() {
  generation = await AsyncStorage.getItem(generationKey);
}

export async function checkGuest() {
  if (
    (await AsyncStorage.getItem(profileKey)) ||
    (await AsyncStorage.getItem(generationKey)) !== generation
  )
    throw Error("The player changed in another window. Reopen BLOOM.");
}

// Serialize moves, score events and ownership changes. Web Locks also cover
// other tabs on the same origin in browsers which support them.
let pending = Promise.resolve();
export function queued<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.then(async () => {
    if (typeof navigator !== "undefined" && navigator.locks)
      return navigator.locks.request("bloom.player", operation);
    return operation();
  });
  pending = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export function readLocal(key: string) {
  return queued(() => AsyncStorage.getItem(key));
}

export function writeLocal(key: string, data: unknown) {
  return queued(async () => {
    if (key === localKey() || key === journalKey()) await checkGuest();
    await AsyncStorage.setItem(key, JSON.stringify(data));
  });
}
