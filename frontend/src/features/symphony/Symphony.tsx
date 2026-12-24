import { useSeedDay } from "../../hooks/useSeedDay";
import { released } from "../../content/catalog";
import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Btn, s } from "../../components/controls";
import { Flower, name, palettes } from "../../components/art";
import { Heading, ui } from "../../components/layout";
import { Pager } from "../../components/Pager";
import { t } from "../../components/theme";
import type { ScreenProps } from "../../hooks/useGame";
import { fromKey } from "../../progress/files";
import { seasonFor, seasonalThemes as themes } from "../../content/season";
import { play } from "../../platform/audio";
import { musicQuery } from "../together/invite";
import { ShareButton } from "../together/ShareButton";

export function usePlayer() {
  const [step, show] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function stop() {
    clearTimeout(timer.current);
    show(-1);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  function perform(tracks: number[][], duet = false, delay = 300) {
    stop();
    const score = duet
      ? Array.from(
          { length: Math.max(...tracks.map((t) => t.length)) },
          (_, i) => tracks.flatMap((t) => (t[i] === undefined ? [] : [t[i]])),
        )
      : tracks.flat().map((c) => [c]);
    function beat(i: number) {
      if (i >= score.length) return stop();
      show(i);
      for (const note of score[i]) play(note);
      timer.current = setTimeout(() => beat(i + 1), delay);
    }
    beat(0);
  }
  return { step, perform, stop };
}
export function Symphony({ save, set, invite, receive, start }: ScreenProps) {
  const player = usePlayer();
  const day = useSeedDay();
  const keys = React.useMemo(
    () =>
      Object.keys(save.records)
        .filter((key) => released(key, day))
        .reverse(),
    [save.records, day],
  );
  const [page, turn] = useState(0);
  const song = invite?.kind === "music" ? invite.tracks : undefined;
  const [tracks, compose] = useState<number[][]>(
    () =>
      song ??
      save.world?.soundtrack ?? [
        save.records[save.current.key]?.flowers[0]?.path ??
          themes[seasonFor(save.world?.season)],
      ],
  );
  const [speed, tempo] = useState<200 | 300 | 450>(
    invite?.kind === "music" ? invite.tempo : (save.world?.tempo ?? 300),
  );
  const [duet, pair] = useState(
    invite?.kind === "music" ? invite.duet : (save.world?.duet ?? false),
  );
  function change(next: number[][]) {
    player.stop();
    pair(false);
    compose(next);
  }
  const playing = player.step >= 0;
  return (
    <>
      <Heading
        title="Bloom Symphony"
        label={song ? "A musical postcard" : "Your moves become music"}
      />
      <View
        style={[
          s.panel,
          {
            width: "100%",
            backgroundColor: t.ink,
            borderRadius: 24,
            paddingVertical: 18,
            gap: 10,
          },
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 60,
            width: "90%",
            gap: 2,
          }}
        >
          {tracks.flat().map((note, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height:
                  player.step === i
                    ? 58
                    : 12 + (note % 5) * 7 + (note < 10 ? 9 : 0),
                backgroundColor:
                  player.step === i ? "white" : palettes[i % 8][0],
                borderRadius: 10,
              }}
            />
          ))}
        </View>
        <Text style={[ui.small, { color: t.paper }]}>
          {tracks.length}/8 phrases · {tracks.flat().length} notes
        </Text>
        <View style={s.row}>
          <Btn
            title={playing ? "Stop" : "Listen"}
            icon={playing ? "mute" : "sound"}
            disabled={!tracks.length}
            action={() =>
              playing
                ? player.stop()
                : player.perform(duet ? tracks.slice(-2) : tracks, duet, speed)
            }
          />
          <Btn
            title="Duet"
            disabled={tracks.length < 2}
            active={duet}
            action={() => {
              pair(!duet);
              player.perform(duet ? tracks : tracks.slice(-2), !duet, speed);
            }}
          />
          <Btn
            title={speed === 300 ? "1×" : speed === 450 ? "Slow" : "Fast"}
            action={() =>
              tempo(speed === 300 ? 200 : speed === 200 ? 450 : 300)
            }
          />
        </View>
      </View>
      <Text style={ui.small}>
        Add a flower to the score. Duet plays the last two phrases together.
        Listening plays audio even if game sounds are off.
      </Text>
      <View style={s.row}>
        <Btn
          title="Undo"
          disabled={!tracks.length}
          action={() => change(tracks.slice(0, -1))}
        />
        <Btn
          title="Clear"
          disabled={!tracks.length}
          action={() => change([])}
        />
        <Btn
          title={
            JSON.stringify(tracks) === JSON.stringify(save.world?.soundtrack) &&
            save.world?.tempo === speed &&
            save.world?.duet === duet
              ? "Saved"
              : "Save tune"
          }
          active
          disabled={!tracks.length}
          action={() => {
            receive(undefined);
            set((v) => ({
              ...v,
              world: { ...v.world, soundtrack: tracks, tempo: speed, duet },
            }));
          }}
        />
      </View>
      {tracks.length > 0 && (
        <ShareButton
          query={musicQuery(duet ? tracks.slice(-2) : tracks, duet, speed)}
          title="Share musical postcard"
          caption="Listen to the melody I grew in BLOOM"
        />
      )}
      <Btn
        title="Add seasonal theme"
        disabled={tracks.length >= 8}
        action={() =>
          change([...tracks, themes[seasonFor(save.world?.season)]])
        }
      />
      <Text style={ui.title}>Flower library</Text>
      {keys.length === 0 && (
        <Text style={ui.small}>Solve a puzzle to add your own melody.</Text>
      )}
      {keys.length > 5 && (
        <Pager page={page} pages={Math.ceil(keys.length / 5)} turn={turn} />
      )}
      {keys.slice(page * 5, page * 5 + 5).map((key) => {
        const p = fromKey(key);
        const flowers = save.records[key].flowers;
        return (
          <View
            key={key}
            style={{
              alignItems: "center",
              gap: 8,
              width: "100%",
              padding: 12,
              borderRadius: 20,
              backgroundColor: t.paper,
            }}
          >
            <Text style={ui.lead}>{p.title}</Text>
            {flowers.map((b) => (
              <View style={s.row} key={b.path.join()}>
                <Flower size={36} seed={b.seed} layer />
                <Btn
                  title={name(b.seed)}
                  action={() => player.perform([b.path], false, speed)}
                />
                <Btn
                  title="+"
                  access={"Add " + name(b.seed)}
                  disabled={tracks.length >= 8}
                  action={() => change([...tracks, b.path])}
                />
              </View>
            ))}
            {flowers.length >= 2 ? (
              <Btn
                title="Play both solutions"
                action={() =>
                  player.perform(
                    flowers.slice(0, 2).map((b) => b.path),
                    true,
                    speed,
                  )
                }
              />
            ) : (
              p.mode === "classic" && (
                <Btn title="Replay" action={() => start(p)} />
              )
            )}
          </View>
        );
      })}
    </>
  );
}
