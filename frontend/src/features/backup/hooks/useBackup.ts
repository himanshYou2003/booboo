import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { initial, Save } from "../../../progress/game";
import {
  Link,
  Snapshot,
  loadLink,
  storeLink,
  createBackup,
  pushBackup,
  readBackup,
  Conflict,
} from "../../../services/remote";

export function useBackup(
  save: Save,
  ready: boolean,
  set: (s: Save) => void,
  scope?: string,
) {
  const [link, attach] = useState<Link | null>(null);
  const [status, report] = useState("Progress stays on this device.");
  const [candidate, preview] = useState<(Snapshot & { token: string }) | null>(
    null,
  );
  const [busy, working] = useState(true);
  const [retry, tick] = useState(0);
  const last = useRef<Save | null>(null);
  const blocked = useRef(false);
  const active = useRef(false);
  const missingLocalSave = useRef(false);
  const initialized = useRef(false);
  useEffect(() => {
    if (ready && !initialized.current) {
      initialized.current = true;
      missingLocalSave.current = save === initial;
    }
  }, [save, ready]);
  async function task(fn: () => Promise<void>) {
    if (active.current) return;
    active.current = true;
    working(true);
    try {
      await fn();
    } catch (e) {
      blocked.current = true;
      last.current = null;
      report(
        e instanceof Conflict
          ? "A newer backup exists. Review it before restoring, or disconnect to keep playing locally."
          : e instanceof Error && e.message.startsWith("Check your")
            ? e.message
            : "Backup unavailable. Local progress is safe. Check your connection and retry.",
      );
    } finally {
      active.current = false;
      working(false);
    }
  }
  useEffect(() => {
    void task(async () => {
      const info = await loadLink(scope);
      if (info) {
        attach(info);
        report("Checking backup…");
      }
    });
    const watcher = AppState.addEventListener("change", (state) => {
      if (state === "active") resend();
    });
    return () => watcher.remove();
  }, []);
  async function connect(info: Link, s: Save) {
    await storeLink(info, scope);
    missingLocalSave.current = false;
    last.current = s;
    blocked.current = false;
    attach(info);
    preview(null);
    report("Backed up · revision " + info.revision);
  }
  function enable() {
    return task(async () => {
      const { token, revision } = await createBackup(save);
      await connect({ token, revision }, save);
    });
  }
  function inspect(token: string) {
    return task(async () => {
      const remote = await readBackup(token);
      if (remote.save.version !== 1) throw Error();
      preview({ ...remote, token });
    });
  }
  function restore() {
    return task(async () => {
      if (!candidate) return;
      const remote = await readBackup(candidate.token);
      if (remote.revision !== candidate.revision) {
        preview({ ...remote, token: candidate.token });
        throw new Conflict();
      }
      await connect(
        { token: candidate.token, revision: remote.revision },
        remote.save,
      );
      set(remote.save);
    });
  }
  function disconnect() {
    return task(async () => {
      await storeLink(null, scope);
      attach(null);
      preview(null);
      blocked.current = false;
      last.current = null;
      report("Disconnected. Your server backup still exists.");
    });
  }
  function resend() {
    blocked.current = false;
    tick((v) => v + 1);
  }
  useEffect(() => {
    if (!link || !blocked.current || busy || candidate) return;
    const handle = setTimeout(resend, 60000);
    return () => clearTimeout(handle);
  }, [link, busy, candidate, retry]);
  useEffect(() => {
    if (
      !ready ||
      !link ||
      busy ||
      candidate ||
      blocked.current ||
      last.current === save
    )
      return;
    const timer = setTimeout(
      () =>
        void task(async () => {
          // A cold launch or lost response can leave the same save on both sides.
          if (!last.current) {
            const remote = await readBackup(link.token);
            if (JSON.stringify(remote.save) === JSON.stringify(save))
              return connect(
                { token: link.token, revision: remote.revision },
                save,
              );
            if (missingLocalSave.current || remote.revision !== link.revision)
              throw new Conflict();
          }
          const next = await pushBackup(link, save);
          await connect({ token: link.token, revision: next.revision }, save);
        }),
      650,
    );
    return () => clearTimeout(timer);
  }, [save, ready, link, busy, candidate, retry]);
  return {
    synced: last.current === save,
    link,
    busy,
    status,
    enable,
    inspect,
    restore,
    candidate,
    disconnect,
    resend,
    cancel: () => preview(null),
  };
}
