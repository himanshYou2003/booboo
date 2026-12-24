import React, { useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Flower, name } from "../../components/art";
import { Heading, Tile, ui } from "../../components/layout";
import { Btn, s } from "../../components/controls";
import { t } from "../../components/theme";
import { points, solver, won, label } from "../../engine/puzzle";
import type { ScreenProps } from "../../hooks/useGame";
import { reconstruct, type Run } from "../../progress/game";
import { play } from "../../platform/audio";
import { Board } from "../gameplay/components/Board";
import { challenge, hybrid, type Invitation } from "./invite";
import { ShareButton } from "./ShareButton";

import { Pager } from "../../components/Pager";
import { request } from "../../services/remote";
import { recordMetric } from "../../progress/metrics";
import { usePlayer } from "../symphony/Symphony";
import { giftDay, melody, receiveGifts, type Gift } from "./rewards";
export { TogetherInbox } from "./Inbox";

function SharedSong({ gift }: { gift: Gift }) {
  const player = usePlayer();
  return (
    <View style={s.panel}>
      <Text style={ui.small}>
        Grown together · {gift.date.slice(0, 10) + " UTC"}
      </Text>
      <Btn
        icon="sound"
        title={player.step >= 0 ? "Stop melody" : "Play shared melody"}
        action={
          player.step >= 0
            ? player.stop
            : () => player.perform([melody(gift.seed)], false, 200)
        }
      />
    </View>
  );
}
function Album({ save }: Pick<ScreenProps, "save">) {
  const [page, turn] = useState(0);
  const all = save.world?.shared;
  if (!all?.length) return null;
  const selected = Math.min(page, all.length - 1);
  const gift = all[all.length - 1 - selected];
  return (
    <>
      <Text style={ui.over}>Shared flowers · {all.length}</Text>
      <Flower seed={gift.seed} size={96} layer />
      <Text style={s.heading}>{name(gift.seed)}</Text>
      <SharedSong key={gift.seed} gift={gift} />
      {all.length > 1 && (
        <Pager page={selected} pages={all.length} turn={turn} />
      )}
    </>
  );
}

export function Together(props: ScreenProps) {
  const { invite, save, go, receive } = props;
  if (invite?.kind === "puzzle")
    return (
      <Practice
        {...props}
        entry={invite}
        key={invite.puzzle.key + "-" + invite.seed + "-" + invite.id}
      />
    );
  const p = save.current;
  const b = save.records[p.key]?.flowers[0];
  const enabled = b && ["classic", "daily", "trail"].includes(p.mode);
  const returned = invite?.kind === "return" && invite;
  return (
    <>
      <Heading title="Bloom together" label="A puzzle for two" />
      {returned && (
        <>
          <Pair {...props} first={returned.seed} second={returned.partner} />
          <Btn title="Close duet" action={() => receive(undefined)} />
        </>
      )}
      {!returned && enabled && (
        <View
          style={[
            s.panel,
            {
              padding: 18,
              borderRadius: 24,
              backgroundColor: t.paper,
              width: "100%",
            },
          ]}
        >
          <Flower layer seed={b.seed} size={108} />
          <Text style={s.heading}>{name(b.seed)}</Text>
          <Text style={ui.small}>
            {p.title} · {b.path.length} moves
          </Text>
          <ShareButton
            title="Send a seed"
            caption={
              "I grew " +
              name(b.seed) +
              " in " +
              b.path.length +
              " moves. What will you grow?"
            }
            query={challenge(p, b)}
          />
        </View>
      )}
      <Text style={s.text}>
        Friends can play as guests. Online, BLOOM verifies both solutions and
        delivers the hybrid to both gardens for 30 days. Offline, use the return
        link. Your taps stay out of the link.
      </Text>
      <Album save={save} />
      <Tile
        title="Choose a flower"
        icon="garden"
        note="Open a Classic, Daily or Butterfly flower to share"
        action={() => go("collection")}
      />
      <Tile
        title="Daily Seed"
        icon="calendar"
        note="Grow today’s flower with a friend"
        action={() => go("daily")}
      />
    </>
  );
}
function Pair({
  first,
  second,
  save,
  set,
  go,
}: { first: number; second: number } & ScreenProps) {
  const seed = hybrid(first, second);
  const kept = save.world?.hybrids ?? [];
  const saved = kept.includes(seed);
  const gift = save.world?.shared?.find((g) => g.seed === seed);
  return (
    <View
      style={[
        s.panel,
        {
          width: "100%",
          backgroundColor: t.paper,
          padding: 18,
          borderRadius: 24,
        },
      ]}
    >
      <View style={s.row}>
        <Flower seed={first} size={52} layer />
        <Text style={s.heading}>+</Text>
        <Flower seed={second} size={52} layer />
      </View>
      <Flower seed={seed} size={112} layer />
      <Text style={ui.over}>
        {first === second ? "Matching blooms" : "Shared hybrid"}
      </Text>
      <Text style={s.heading}>{name(seed)}</Text>
      {gift && <SharedSong gift={gift} />}
      <Btn
        icon="garden"
        title={saved ? "View my garden" : "Plant hybrid"}
        disabled={!saved && kept.length >= 512}
        action={() => {
          if (saved) return go("living");
          const date = giftDay();
          set((v) => {
            const next = receiveGifts(v, [{ seed, date }]);
            return {
              ...next,
              world: {
                ...next.world,
                slots: [
                  seed,
                  ...(v.world?.slots ?? []).filter((s) => s !== seed),
                ].slice(0, 5),
              },
            };
          });
        }}
      />
      {!saved && kept.length >= 512 && (
        <Text style={ui.small}>Your hybrid album is full.</Text>
      )}
    </View>
  );
}
function Practice(
  props: ScreenProps & { entry: Extract<Invitation, { kind: "puzzle" }> },
) {
  const {
    entry: { puzzle: p, seed, moves, id },
    set,
    reduced,
    save,
    go,
    receive,
  } = props;
  const [run, change] = useState<Run>({ path: [], guided: false });
  const [hint, suggest] = useState(-1);
  const key = useRef(false);
  const { board, flowers } = reconstruct(p, run);
  const done = won(board, p.target);
  const mine = flowers[points(board)[0]];
  const [status, report] = useState("");
  React.useEffect(() => {
    if (!done) return;
    recordMetric("challengeComplete");
    if (seed === undefined || !id) return;
    let mounted = true;
    report("Growing both gardens…");
    void request<Gift>("together/finish", "POST", undefined, {
      id,
      key: p.key,
      seed: mine,
      parent: seed,
      path: run.path,
    })
      .then((gift) => {
        if (gift.seed !== hybrid(seed, mine)) throw Error();
        set((prev) => receiveGifts(prev, [gift]));
        if (mounted) report("Hybrid sent to your friend’s garden.");
      })
      .catch(() => {
        if (mounted)
          report(
            "Couldn’t deliver automatically. Send the hybrid back by link.",
          );
      });
    return () => {
      mounted = false;
    };
  }, [done, id, p.key, mine, run.path, seed, set]);
  const size = Math.min(380, useWindowDimensions().width - 64);
  return (
    <>
      <Heading label="Guest challenge · Unranked" title={p.title} />
      {done ? (
        <>
          {seed !== undefined ? (
            <>
              <Text style={s.text}>
                You · {run.path.length} moves / Friend · {moves}
              </Text>
              <Pair {...props} first={seed} second={mine} />
              {!!status && (
                <Text style={ui.small} accessibilityLiveRegion="polite">
                  {status}
                </Text>
              )}
              <ShareButton
                title="Send hybrid back"
                query={challenge(p) + "&seed=" + seed + "&partner=" + mine}
                caption={"We grew " + name(hybrid(seed, mine)) + " together!"}
              />
            </>
          ) : (
            <>
              <Flower seed={mine} size={108} layer />
              <Text style={s.heading}>{name(mine)}</Text>
            </>
          )}
          <Btn
            title="Play again"
            action={() => change({ path: [], guided: false })}
          />
        </>
      ) : (
        <>
          <Text style={s.text}>
            Tap halfway between opposite flowers.{" "}
            {p.target !== undefined
              ? "Finish on " + label(p.target) + "."
              : "Leave one flower."}
          </Text>
          <Board
            p={p}
            size={size}
            run={run}
            pair={[]}
            reduced={reduced}
            hint={hint}
            keyboardMove={key}
            commit={(c) => {
              if (save.sound) play(c);
              suggest(-1);
              change({ ...run, path: run.path.concat(c) });
            }}
          />
          <Text style={ui.small}>
            {hint === -3
              ? "Undo to find a winning path."
              : hint >= 0
                ? "Try " + label(hint)
                : run.path.length +
                  (run.path.length === 1 ? " move" : " moves") +
                  " · Campaign progress stays separate"}
          </Text>
          <View style={s.row}>
            <Btn
              title="Undo"
              disabled={!run.path.length}
              action={() => {
                suggest(-1);
                change({ ...run, path: run.path.slice(0, -1) });
              }}
            />
            <Btn
              title="Hint"
              action={() => {
                const n = solver(p.target)(board).next;
                suggest(n < 0 ? -3 : n);
              }}
            />
          </View>
        </>
      )}
      <Btn
        title="Back to BLOOM"
        action={() => {
          receive(undefined);
          go("home");
        }}
      />
    </>
  );
}
