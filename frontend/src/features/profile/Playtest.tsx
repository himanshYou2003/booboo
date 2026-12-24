import { readStudy, subscribeStudy, study } from "../../progress/retention";
import React from "react";
import { Text, View } from "react-native";
import { Btn, s } from "../../components/controls";
import { ui } from "../../components/layout";
import {
  observeDiary,
  submitSummary,
  rate,
  readyDiary,
  readDiary,
  toggleDiary,
} from "../../progress/metrics";
export function Playtest() {
  const [open, toggle] = React.useState(false);
  const [data, set] = React.useState(readDiary);
  React.useEffect(() => {
    void readyDiary.then(() => set(readDiary()));
    return observeDiary(() => set(readDiary()));
  }, []);
  const [busy, sending] = React.useState(false);
  const [failed, error] = React.useState(false);
  const c = data.counts;
  return (
    <>
      <Btn
        title="Playtest diary"
        action={() => {
          set(readDiary());
          toggle(!open);
        }}
      />
      <RetentionConsent />
      {open && (
        <>
          <Text style={ui.small}>
            Optional counts for everyone using this device. Private on this
            device unless you send a summary. Disabling clears local counts.
          </Text>
          {data.enabled && (
            <>
              <Text style={s.text}>
                First level {c.firstLevel ? "✓" : "—"} · First meadow{" "}
                {c.firstMeadow ? "✓" : "—"}
              </Text>
              <Text style={ui.small}>
                Returned on days 1, 7 and 30 ·{" "}
                {[1, 7, 30]
                  .map((n) => (data.returns.includes(n) ? "✓" : "—"))
                  .join(" / ")}
              </Text>
              <Text style={ui.small}>
                {c.garden ?? 0} garden visits · {c.replay ?? 0} replays
              </Text>
              <Text style={ui.small}>
                {c.challengeOpen ?? 0} invitations opened ·{" "}
                {c.challengeComplete ?? 0} completed · {c.invitedStart ?? 0}{" "}
                opens before Level 1
              </Text>
              <Text style={ui.small}>
                {c.merge ?? 0} merges · {c.slowFrame ?? 0} JS responses over 33
                ms · longest JS response {data.worst} ms
              </Text>
              {data.sent ? (
                <Text style={ui.small}>
                  Summary sent. Further changes stay on this device.
                </Text>
              ) : (
                <>
                  <Text style={s.text}>How much fun was this session?</Text>
                  <View style={s.row}>
                    {["Little", "Some", "Lots"].map((label, i) => (
                      <Btn
                        key={label}
                        title={label}
                        active={data.rating === i}
                        action={() => {
                          rate(i);
                          set(readDiary());
                        }}
                      />
                    ))}
                  </View>
                  <Text style={ui.small}>
                    Optional · Send these counts, diary age group and rating
                    once to BLOOM. No account details or puzzle paths. Anonymous
                    totals expire after 13 weeks.
                  </Text>
                  <Btn
                    disabled={busy}
                    title={busy ? "Sending…" : "Send anonymous summary once"}
                    action={async () => {
                      sending(true);
                      error(false);
                      try {
                        await submitSummary();
                        set(readDiary());
                      } catch {
                        error(true);
                      } finally {
                        sending(false);
                      }
                    }}
                  />
                  {failed && (
                    <Text style={ui.small}>
                      Delivery unconfirmed. Your diary is saved here.
                    </Text>
                  )}
                </>
              )}
            </>
          )}
          <Btn
            disabled={busy}
            title={data.enabled ? "Clear and disable" : "Enable on this device"}
            action={() => {
              error(false);
              toggleDiary();
              set(readDiary());
            }}
          />
        </>
      )}
    </>
  );
}

function RetentionConsent() {
  const status = React.useSyncExternalStore(
    subscribeStudy,
    readStudy,
    readStudy,
  );
  const [open, toggle] = React.useState(false);
  const [busy, wait] = React.useState(false);
  const [failed, error] = React.useState(false);
  async function choose(action: "join" | "erase" | "reload") {
    wait(true);
    error(false);
    try {
      await study(action);
    } catch {
      error(true);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <Btn title="Return study" action={() => toggle(!open)} />
      {open && (
        <View style={s.panel}>
          <Text style={ui.lead}>Optional · 30 days</Text>
          <Text style={ui.small}>
            Help us learn how often players come back. Separate from your diary,
            this study covers everyone on this installation.
          </Text>
          <Text style={ui.small}>
            If you join, BLOOM sends a random installation code now and on
            online returns on days 1, 7 and 30 (UTC). We store its hash, join
            day and return milestones for up to 91 days. No account details or
            puzzle paths.
          </Text>
          <Text style={ui.small}>
            Stop and delete here before clearing storage or uninstalling.
            Offline deletion retries on reopening.
          </Text>
          {status === "unavailable" ? (
            <Btn
              title="Retry storage"
              disabled={busy}
              action={() => choose("reload")}
            />
          ) : (
            <>
              {(status === "off" || status === "joining") && (
                <Btn
                  title={
                    status === "joining" ? "Retry joining" : "Join return study"
                  }
                  disabled={busy}
                  action={() => choose("join")}
                />
              )}
              {status !== "off" && (
                <>
                  <Text accessibilityLiveRegion="polite" style={ui.small}>
                    {
                      {
                        active: "Sharing enabled",
                        erasing: "Sharing stopped · Deletion pending",
                        finished: "Study complete · Sharing ended",
                        joining: "Joining unconfirmed",
                      }[status]
                    }
                  </Text>
                  <Btn
                    title={
                      status === "erasing"
                        ? "Retry deletion"
                        : "Stop and delete study data"
                    }
                    disabled={busy}
                    action={() => choose("erase")}
                  />
                </>
              )}
            </>
          )}
          {failed && (
            <Text accessibilityLiveRegion="polite" style={ui.small}>
              Change unconfirmed. Check your connection and device storage, then
              try again.
            </Text>
          )}
        </View>
      )}
    </>
  );
}
