import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CompanionId } from "../../content/companions";
import { checkGuest, generationKey, localKey, queued } from "../../store/local";
import {
  applyBookmark,
  readProgress,
  storyKey,
  type Bookmark,
  type StoryProgress,
} from "./storyProgress";
export type { Bookmark } from "./storyProgress";

type Change = { id: CompanionId; patch: Partial<Bookmark> };

async function storageKey(name?: string) {
  if (name) return storyKey(localKey(name));
  await checkGuest();
  return storyKey(localKey(), await AsyncStorage.getItem(generationKey));
}

export function useStoryProgress(name?: string) {
  const session = useMemo(
    () => ({ pending: [] as Change[], active: false, key: "" }),
    [name],
  );
  const [state, setState] = useState({
    session,
    ready: false,
    progress: {} as StoryProgress,
    error: false,
  });

  useEffect(() => {
    let cancelled = false;
    session.active = true;
    void queued(async () => {
      session.key = await storageKey(name);
      return readProgress(await AsyncStorage.getItem(session.key));
    }).then(
      (progress) => {
        if (!cancelled)
          setState({ session, progress, ready: true, error: false });
      },
      () => {
        // The reader can still run in memory when device storage is unavailable.
        if (!cancelled)
          setState({ session, progress: {}, ready: true, error: true });
      },
    );
    return () => {
      session.active = false;
      cancelled = true;
    };
  }, [name, session]);

  const ready = state.session === session && state.ready;
  const update = useCallback(
    (id: CompanionId, patch: Partial<Bookmark>) => {
      if (!ready || !session.active) return;
      const change = { id, patch: { ...patch, updated: Date.now() } };
      session.pending.push(change);
      setState((prev) => ({
        ...prev,
        progress: applyBookmark(prev.progress, id, change.patch),
      }));
      // Merge against the latest on-disk copy inside the player lock. A failed
      // batch remains pending and is retried with the next reading action.
      void queued(async () => {
        if (!session.pending.length) return;
        const key = await storageKey(name);
        if (session.key && key !== session.key)
          throw Error("Story profile changed");
        session.key = key;
        let next = readProgress(await AsyncStorage.getItem(key));
        const count = session.pending.length;
        for (const item of session.pending)
          next = applyBookmark(next, item.id, item.patch);
        await AsyncStorage.setItem(key, JSON.stringify(next));
        session.pending.splice(0, count);
        if (session.active && !session.pending.length)
          setState({ session, progress: next, ready: true, error: false });
      }).catch(() => {
        if (session.active) setState((prev) => ({ ...prev, error: true }));
      });
    },
    [ready, name, session],
  );

  return {
    ready,
    error: ready && state.error,
    progress: ready ? state.progress : ({} as StoryProgress),
    update,
  };
}
