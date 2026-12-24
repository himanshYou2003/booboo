import React from "react";
import { LinkContext } from "./Inbox";
import { Platform, Share, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Btn } from "../../components/controls";
import { ui } from "../../components/layout";

export function ShareButton({
  query,
  title,
  caption,
}: {
  query: string;
  title: string;
  caption: string;
}) {
  const [status, say] = React.useState("");
  const prepare = React.useContext(LinkContext);
  // A cancelled native sheet or expired browser gesture can be retried
  // immediately without issuing another receipt.
  const prepared = React.useRef<{
    query: string;
    link: string;
    at: number;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);
  async function send() {
    if (busy) return;
    setBusy(true);
    say("");
    try {
      const base =
        process.env.EXPO_PUBLIC_SHARE_URL ||
        (Platform.OS === "web"
          ? window.location.origin + window.location.pathname
          : "bloom://play");
      const cache = prepared.current;
      let ready = query;
      if (cache?.query === query && Date.now() - cache.at < 300000)
        ready = cache.link;
      else if (query.includes("&moves=")) {
        ready = await prepare(query).catch(() => query);
        if (ready !== query)
          prepared.current = { query, link: ready, at: Date.now() };
      }
      const fallback =
        query.includes("&moves=") && query === ready
          ? "Ask your friend to send the hybrid back."
          : "";
      const url = base.split(/[?#]/)[0] + "?" + ready;
      say(fallback);
      const message = caption + "\n" + url;
      if (Platform.OS !== "web") {
        await Share.share({ message });
        return;
      }
      if (typeof navigator.share === "function") {
        await navigator.share({ text: caption, url });
        return;
      }
      if (!(await Clipboard.setStringAsync(message))) throw Error();
      say("Copied to clipboard. " + fallback);
    } catch (e) {
      if (
        (e as Error).name === "NotAllowedError" &&
        prepared.current?.query === query
      )
        say("Your link is ready. Tap again to share.");
      else if ((e as Error).name !== "AbortError")
        say("Sharing unavailable. Check sharing permissions.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Btn
        icon="share"
        title={busy ? "Preparing…" : title}
        disabled={busy}
        action={send}
        active
      />
      {!!status && (
        <Text accessibilityLiveRegion="polite" style={ui.small}>
          {status}
        </Text>
      )}
    </View>
  );
}
