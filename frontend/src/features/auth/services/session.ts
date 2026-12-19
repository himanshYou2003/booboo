import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  endpoint,
  request,
  storeLink,
  loadLink,
  Snapshot,
} from "../../../services/remote";
import { localKey } from "../../../store/progress";
import { Save } from "../../../progress/game";

export type Account = {
  name: string;
  firstName?: string;
  email: string;
  token: string;
};
const key = "bloom.profile." + endpoint;
export const scope = (name: string) => "bloom.auth." + name.replace(/ /g, "");
export async function session() {
  const profile = await AsyncStorage.getItem(key);
  if (!profile) return null;
  const data = JSON.parse(profile);
  const link = await loadLink(scope(data.name));
  return link ? ({ ...data, token: link.token } as Account) : null;
}
export async function login(
  mode: "signin" | "signup",
  email: string,
  password: string,
  guest: Save,
  chosenName?: string,
) {
  const {
    name,
    email: address,
    firstName,
    token,
    save,
    revision,
  } = await request<Account & Snapshot>("auth/" + mode, "POST", undefined, {
    email,
    password,
    ...(mode === "signup" ? { save: guest, firstName: chosenName } : {}),
  });
  await storeLink({ revision, token }, scope(name));
  await AsyncStorage.multiSet([
    [localKey(name), JSON.stringify(save)],
    [key, JSON.stringify({ name, firstName, email: address })],
  ]);
  return { name, firstName, email: address, token };
}
export async function logout(user: Account) {
  await request("auth/signout", "POST", user.token, {}).catch(() => {});
  await AsyncStorage.removeItem(key);
  await storeLink(null, scope(user.name));
}
