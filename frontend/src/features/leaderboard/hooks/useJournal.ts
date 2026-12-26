import { journalKey, readLocal, writeLocal } from "../../../store/local";
import { useEffect, useState, useRef } from "react";
import { randomUUID } from "expo-crypto";
import { request } from "../../../services/remote";

import { useSeedDay } from "../../../hooks/useSeedDay";
import { Puzzle, released } from "../../../content/catalog";
import type { Save } from "../../../progress/game";
import { Finish, Result, score } from "../../../progress/score";
import type { Account } from "../../auth/services/session";

const RECENT_HISTORY_LIMIT = 50;

export function useJournal(
  user: Account | null,
  synced: boolean,
  records: Save["records"],
) {
  const day = useSeedDay();
  const storage = journalKey(user?.name);
  const [items, update] = useState<Result[]>([]);
  const [loaded, ready] = useState(false);
  const [error, fail] = useState(false),
    [tick, retry] = useState(0);
  const [revision, bump] = useState(0);
  const sending = useRef(false);
  useEffect(() => {
    readLocal(storage)
      .then((raw) => {
        const old: Result[] = JSON.parse(raw ?? "[]");
        update((prev) => {
          const merged = [...prev, ...old];
          return user ? merged : merged.slice(0, RECENT_HISTORY_LIMIT);
        });
        ready(true);
      })
      .catch(() => fail(true));
  }, []);
  useEffect(() => {
    if (loaded) void writeLocal(storage, items).catch(() => fail(true));
  }, [loaded, items]);
  useEffect(() => {
    if (!user || !loaded || !synced || !items.length || sending.current) return;
    if (error) {
      const id = setTimeout(() => {
        fail(false);
        retry(tick + 1);
      }, 15000);
      return () => clearTimeout(id);
    }
    // Defer old wins without a corresponding record to avoid blocking
    // newer scores. They become eligible again when their record returns.
    let index = items.length - 1;
    while (
      index >= 0 &&
      (!records[items[index].key] || !released(items[index].key, day))
    )
      index--;
    if (index < 0) return;
    const { id, key, path, guided } = items[index];
    sending.current = true;
    request("me/wins", "POST", user.token, { id, key, path, guided })
      .then(() => {
        sending.current = false;
        update((prev) => prev.filter((item) => item.id !== id));
        bump((n) => n + 1);
      })
      .catch(() => {
        sending.current = false;
        fail(true);
      });
  }, [items, user, loaded, synced, records, error, tick, day]);
  function record(p: Puzzle, run: Pick<Finish, "path" | "guided">) {
    const item = {
      id: randomUUID(),
      key: p.key,
      path: run.path,
      guided: run.guided,
      title: p.title,
      score: score(p, run.path.length),
      at: new Date().toISOString(),
    };
    update((old) => {
      const next = [item, ...old];
      return user ? next : next.slice(0, RECENT_HISTORY_LIMIT);
    });
  }
  return { items, record, revision, error };
}
