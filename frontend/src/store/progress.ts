import { createStore, useStore } from "zustand";
import type { Dispatch, SetStateAction } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect } from "react";
import { resumeUnlocked } from "../progress/levels";
import { initial, Save } from "../progress/game";
export const localKey = (name?: string) =>
  name ? "bloom.save." + name : "bloom.native.1";
let writes = Promise.resolve();
export function useProgress(name?: string) {
  const key = localKey(name);
  // Each mounted player owns an isolated store, including during account switches.
  const [store] = useState(() =>
    createStore<{ save: Save; set: Dispatch<SetStateAction<Save>> }>()(
      (update) => ({
        save: initial,
        set: (next) =>
          update(({ save }) => ({
            save: resumeUnlocked(
              typeof next === "function" ? next(save) : next,
            ),
          })),
      }),
    ),
  );
  const { save, set } = useStore(store);
  const [ready, loaded] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    writes
      .then(() => AsyncStorage.getItem(key))
      .then((raw) => {
        if (raw) {
          const data = JSON.parse(raw);
          if (data.version !== 1) throw Error();
          set(data);
        }
        loaded(true);
      })
      .catch(() => fail(true));
  }, [key, set]);
  useEffect(() => {
    if (ready)
      writes = writes
        .then(() => AsyncStorage.setItem(key, JSON.stringify(save)))
        .catch(() => fail(true));
  }, [save, ready]);
  return { save, set, ready, error };
}
