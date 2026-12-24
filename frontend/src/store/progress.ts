import { createStore, useStore } from "zustand";
import type { Dispatch, SetStateAction } from "react";
import { localKey, readLocal, writeLocal } from "./local";
import { useState, useEffect } from "react";
import { resumeUnlocked } from "../progress/levels";
import { initial, Save } from "../progress/game";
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
    readLocal(key)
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
    if (ready) void writeLocal(key, save).catch(() => fail(true));
  }, [save, ready]);
  return { save, set, ready, error };
}
