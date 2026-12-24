import React from "react";
import { AppState } from "react-native";
import type { ScreenProps } from "../../hooks/useGame";
import { request } from "../../services/remote";
import { invitation } from "./invite";
import { receiveGifts, type Receipt, type Gift } from "./rewards";

export const LinkContext = React.createContext(async (query: string) => query);
export function TogetherInbox({
  save,
  set,
  children,
}: React.PropsWithChildren<Pick<ScreenProps, "save" | "set">>) {
  const receipts = save.world?.invitations;
  React.useEffect(() => {
    if (!receipts?.length) return;
    let active = true,
      busy = false;
    async function poll() {
      if (busy || AppState.currentState === "background") return;
      const tokens = receipts
        ?.filter((r) => r.expires > Date.now())
        .map((r) => r.token);
      if (!tokens?.length) return;
      busy = true;
      try {
        const gifts = await request<Gift[]>(
          "together/inbox",
          "POST",
          undefined,
          { tokens },
        );
        if (!active || !gifts.length) return;
        set((prev) => receiveGifts(prev, gifts));
      } catch {
        /* Active receipts remain eligible until expiry. */
      } finally {
        busy = false;
      }
    }
    void poll();
    const interval = setInterval(poll, 60000);
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void poll();
    });
    return () => {
      active = false;
      clearInterval(interval);
      listener.remove();
    };
  }, [receipts, set]);

  const prepare = async (query: string) => {
    const entry = invitation("https://bloom.invalid/?" + query);
    if (entry?.kind !== "puzzle" || entry.seed === undefined) return query;
    const key = entry.puzzle.key;
    const bloom = save.records[key]?.flowers.find(
      (b) => b.seed === entry.seed && b.path.length === entry.moves,
    );
    if (!bloom) return query;
    const stillActive = (receipts ?? []).filter((r) => r.expires > Date.now());
    if (stillActive.length >= 64) return query;
    // Keep offline sharing usable on a stalled network. Unclaimed
    // invitations expire on the server without changing the local garden.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const response = await Promise.race([
      request<Receipt & { id: string }>("together/invite", "POST", undefined, {
        key,
        seed: bloom.seed,
        path: bloom.path,
      }),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), 2400);
      }),
    ]).finally(() => clearTimeout(timer));
    if (!response) return query;
    if (
      !/^[0-9a-f]{48}$/.test(response.id) ||
      !/^[0-9a-f]{48}$/.test(response.token) ||
      !Number.isSafeInteger(response.expires)
    )
      return query;
    const { token, expires } = response;
    set((prev) => ({
      ...prev,
      world: {
        ...prev.world,
        invitations: [
          { token, expires },
          ...(prev.world?.invitations ?? []).filter(
            (r) => r.expires > Date.now(),
          ),
        ].slice(0, 64),
      },
    }));
    return query + "&invite=" + response.id;
  };
  return (
    <LinkContext.Provider value={prepare}>{children}</LinkContext.Provider>
  );
}
