import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { AppState } from "react-native";
import { revisionKey, writeLocal } from "../../../store/local";
import { initial, type Save } from "../../../progress/game";
import { mergeProgress } from "../../../progress/merge";
import type { Account } from "../../auth/services/session";
import { pushBackup, readBackup, Conflict } from "../../../services/remote";

export function useBackup(
  save: Save,
  ready: boolean,
  set: Dispatch<SetStateAction<Save>>,
  user: Account | null,
) {
  const [busy, working] = useState(false);
  const [status, report] = useState("Saved on this device.");
  const [retry, tick] = useState(0);
  const [synced, mark] = useState<Save>();
  const revision = useRef(user?.revision);
  const checkRemote = useRef(true);
  const mounted = useRef(true);
  const sending = useRef(false);
  const latest = useRef(save);
  latest.current = save;

  useEffect(() => {
    mounted.current = true;
    if (!user) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        checkRemote.current = true;
        tick((n) => n + 1);
      }
    });
    return () => {
      mounted.current = false;
      sub.remove();
    };
  }, [user]);

  useEffect(() => {
    if (
      !ready ||
      !user ||
      busy ||
      sending.current ||
      (!checkRemote.current && synced === save)
    )
      return;
    const { token, name } = user;
    async function remember(value: number) {
      revision.current = value;
      await writeLocal(revisionKey(name), value);
      tick(0);
    }
    async function sync() {
      sending.current = true;
      working(true);
      try {
        if (checkRemote.current) {
          const remote = await readBackup(token);
          if (!mounted.current) return;
          checkRemote.current = false;
          tick(0);
          const local = latest.current;
          if (JSON.stringify(remote.save) === JSON.stringify(local)) {
            await remember(remote.revision);
            mark(local);
            report("Synced with your account.");
            return;
          }
          const missingWins = Object.entries(remote.save.records).some(
            ([k, r]) => !local.records[k] || local.records[k].best > r.best,
          );
          if (
            remote.revision !== revision.current ||
            local === initial ||
            missingWins
          ) {
            const combined = mergeProgress(remote.save, local);
            revision.current = remote.revision;
            set(combined);
            tick(0);
            return;
          }
        }
        const current = latest.current;
        const result = await pushBackup(
          { token, revision: revision.current! },
          current,
        );
        if (!mounted.current) return;
        await remember(result.revision);
        mark(current);
        report("Synced with your account.");
      } catch (e) {
        if (!mounted.current) return;
        checkRemote.current = true;
        report(
          e instanceof Conflict
            ? "Combining progress from another device…"
            : e instanceof Error && e.message.startsWith("Session expired")
              ? e.message
              : "Saved locally. Sync will retry automatically.",
        );
        tick(e instanceof Conflict ? 0 : -1);
      } finally {
        sending.current = false;
        if (mounted.current) working(false);
      }
    }
    const timer = setTimeout(
      () => void sync(),
      retry < 0 ? 15000 : checkRemote.current ? 0 : 650,
    );
    return () => clearTimeout(timer);
  }, [user, save, ready, synced, retry, busy, set]);
  return { synced: synced === save, busy, status };
}
