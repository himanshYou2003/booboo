import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  request,
  storeLink,
  loadLink,
  type Snapshot,
} from "../../../services/remote";
import {
  localKey,
  journalKey,
  queued,
  profileKey as key,
  checkGuest,
  generationKey,
  beginGuest,
  revisionKey,
} from "../../../store/local";
import type { Save } from "../../../progress/game";
import type { Result } from "../../../progress/score";
import { mergeProgress } from "../../../progress/merge";

export type Account = {
  name: string;
  firstName?: string;
  email: string;
  token: string;
  revision: number;
};

const scope = (name: string) => "bloom.auth." + name.replace(/ /g, "");
const guestKeys = [localKey(), journalKey()];

async function migrate(name: string) {
  // Only migrate legacy data for a previously authenticated profile.
  for (const [old, current] of [
    ["bloom.save." + name, localKey(name)],
    ["bloom.journal." + name, journalKey(name)],
  ]) {
    const raw = await AsyncStorage.getItem(old);
    if (raw !== null && (await AsyncStorage.getItem(current)) === null)
      await AsyncStorage.setItem(current, raw);
  }
}

// Stage large values separately so a single AsyncStorage row never has
// to contain both the whole garden and its entire score history.
const stagedSave = key + ".garden";
const stagedHistory = key + ".history";
async function finishTransfer(
  profile: Pick<Account, "name" | "email" | "firstName">,
  revision: number,
  generation: string,
) {
  const save = await AsyncStorage.getItem(stagedSave);
  const history = await AsyncStorage.getItem(stagedHistory);
  if (!save || !history) throw Error("Unable to recover saved progress.");
  await AsyncStorage.multiSet([
    [localKey(profile.name), save],
    [journalKey(profile.name), history],
    [revisionKey(profile.name), String(revision)],
    [generationKey, generation],
  ]);
  await AsyncStorage.multiRemove(guestKeys);
  await AsyncStorage.setItem(key, JSON.stringify(profile));
  await AsyncStorage.multiRemove([stagedSave, stagedHistory]).catch(() => {});
}

export function session(): Promise<Account | null> {
  return queued(async () => {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const { name, email, firstName, transfer } = JSON.parse(raw);
      const profile = { name, email, firstName };
      if (transfer)
        await finishTransfer(profile, transfer.revision, transfer.generation);
      const link = await loadLink(scope(name));
      if (link) {
        await migrate(name);
        if ((await AsyncStorage.getItem(localKey(name))) === null)
          await AsyncStorage.setItem(revisionKey(name), "-1");
        const saved = await AsyncStorage.getItem(revisionKey(name));
        return {
          ...profile,
          token: link.token,
          revision: saved === null ? link.revision : Number(saved),
        };
      }
      await AsyncStorage.removeItem(key);
    }
    await beginGuest();
    return null;
  });
}

let connecting = false;
export async function login(
  mode: "signin" | "signup",
  email: string,
  password: string,
  guest: Save,
  chosenName?: string,
) {
  if (connecting) throw Error("Sign-in already in progress.");
  connecting = true;
  try {
    // Authenticate before transferring any data. The account sync hook sends
    // the combined save, then the score queue submits its original win IDs.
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
      ...(mode === "signup" ? { firstName: chosenName } : {}),
    });
    const profile = { name, firstName, email: address };
    await queued(async () => {
      await checkGuest();
      const stored = await AsyncStorage.getItem(localKey());
      if (
        !stored ||
        JSON.stringify(JSON.parse(stored)) !== JSON.stringify(guest)
      )
        throw Error("Guest progress changed. Reopen BLOOM before signing in.");
      if (mode === "signin") await migrate(name);
      const local = await AsyncStorage.getItem(localKey(name));
      const base = await AsyncStorage.getItem(revisionKey(name));
      const cached: Save | undefined = local ? JSON.parse(local) : undefined;
      // A matching base means local edits happened after this server snapshot.
      // Preserve the local appearance, including a pending privacy change.
      const account = cached ? mergeProgress(save, cached) : save;
      if (cached?.world && base === String(revision)) {
        account.world = { ...account.world, ...cached.world };
      }
      const merged = mergeProgress(account, guest);
      const pending: Result[] = JSON.parse(
        (await AsyncStorage.getItem(journalKey(name))) ?? "[]",
      );
      const history: Result[] = JSON.parse(
        (await AsyncStorage.getItem(journalKey())) ?? "[]",
      );
      const items = new Map(pending.map((item) => [item.id, item]));
      for (const item of history)
        if (guest.records[item.key] && !items.has(item.id))
          items.set(item.id, item);

      await AsyncStorage.multiSet([
        [stagedSave, JSON.stringify(merged)],
        [stagedHistory, JSON.stringify([...items.values()])],
      ]);
      await storeLink({ revision, token }, scope(name));
      // Commit ownership with one key before touching either player's data.
      // A restart replays this transfer until both account writes succeed.
      const generation = String(
        Number(await AsyncStorage.getItem(generationKey)) + 1,
      );
      await AsyncStorage.setItem(
        key,
        JSON.stringify({ ...profile, transfer: { revision, generation } }),
      );
      try {
        await finishTransfer(profile, revision, generation);
      } catch {
        throw Error("Reopen BLOOM to finish connecting your saved garden.");
      }
    });
    return { ...profile, token, revision };
  } finally {
    connecting = false;
  }
}
export async function logout(user: Account) {
  await queued(async () => {
    const raw = await AsyncStorage.getItem(key);
    if (
      !raw ||
      JSON.parse(raw).name !== user.name ||
      (await loadLink(scope(user.name)))?.token !== user.token
    )
      throw Error("The player changed. Reopen BLOOM.");
    await beginGuest();
    await AsyncStorage.removeItem(key);
    await storeLink(null, scope(user.name));
  });
  void request("auth/signout", "POST", user.token, {}).catch(() => {});
}
