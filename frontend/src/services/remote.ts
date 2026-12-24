import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Save } from "../progress/game";
import { endpoint } from "../config/environment";
export { endpoint };

export type Link = { token: string; revision: number };
export type Snapshot = { save: Save; revision: number; updatedAt: string };
export async function loadLink(key: string): Promise<Link | null> {
  const raw =
    Platform.OS === "web"
      ? await AsyncStorage.getItem(key)
      : await SecureStore.getItemAsync(key);
  if (!raw) return null;
  const data = JSON.parse(raw);
  return data.endpoint === endpoint
    ? { token: data.token, revision: data.revision }
    : null;
}
export async function storeLink(link: Link | null, key: string) {
  const data = JSON.stringify({ ...link, endpoint });
  if (Platform.OS === "web")
    return link
      ? AsyncStorage.setItem(key, data)
      : AsyncStorage.removeItem(key);
  return link
    ? SecureStore.setItemAsync(key, data)
    : SecureStore.deleteItemAsync(key);
}
export class Conflict extends Error {}
export async function request<T>(
  path: string,
  method: string,
  token?: string,
  body?: unknown,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(endpoint + "/v1/" + path, {
      method,
      signal: controller.signal,
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok && path.startsWith("auth/"))
      throw Error((await response.json()).error || "Check email and password");
    if (response.status === 204) return undefined as T;
    if (response.status === 409) throw new Conflict();
    if (!response.ok)
      throw new Error(
        response.status === 401
          ? "Session expired. Sign out and sign in again to sync."
          : response.status === 413
            ? "Account storage limit reached."
            : "Saved locally. Sync will retry automatically.",
      );
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
export const readBackup = (token: string) =>
  request<Snapshot>("me", "GET", token);
export const pushBackup = (link: Link, save: Save) =>
  request<Omit<Snapshot, "save">>("me", "PUT", link.token, {
    revision: link.revision,
    save,
  });
