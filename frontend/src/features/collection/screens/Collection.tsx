import React, { useState, useRef } from "react";
import {
  Text,
  View,
  Platform,
  ImageBackground,
  Pressable,
  useWindowDimensions,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { Puzzle } from "../../../content/catalog";
import { Save, Bloom } from "../../../progress/game";
import { parseSave, fromKey } from "../../../progress/files";
import { postcard, exportFile, importFile } from "../../../platform/share";
import { Heading, ui } from "../../../components/layout";
import { s, Btn } from "../../../components/controls";
import { name, Flower } from "../../../components/art";
import { t } from "../../../components/theme";
import { label } from "../../../engine/puzzle";
export type Selection = { p: Puzzle; b: Bloom };
export function Files({
  save,
  restore,
}: {
  save: Save;
  restore: (s: Save) => void;
}) {
  const [pending, review] = useState<Save>(),
    [message, say] = useState("");
  async function read() {
    try {
      const text = await importFile();
      if (!text) return;
      const data = parseSave(text);
      review(data);
      say(
        JSON.parse(text).records
          ? ""
          : "Legacy import restores Classic progress. Missing routes are reconstructed. Original designs and other modes may differ.",
      );
    } catch {
      say("Could not read this backup. Your garden is unchanged.");
    }
  }
  return (
    <>
      <Heading label="Local storage" title="Save files" />
      <Text style={s.text}>
        Keep a copy of your puzzles, flowers and settings. Account keys,
        rankings and score history stay separate.
      </Text>
      <Btn
        title="Export save"
        icon="share"
        active
        action={() =>
          exportFile(JSON.stringify(save)).catch(() =>
            say("Export unavailable."),
          )
        }
      />
      {pending ? (
        <>
          <Text style={s.text}>
            Replace this game with {pending.order.length} planted flowers and{" "}
            {Object.keys(pending.runs).length} unfinished puzzles? Linked
            backups will update too.
          </Text>
          <Btn title="Confirm restore" active action={() => restore(pending)} />
          <Btn
            title="Cancel"
            action={() => {
              review(undefined);
              say("");
            }}
          />
        </>
      ) : (
        <Btn title="Restore save" action={read} />
      )}
      {!!message && <Text style={ui.small}>{message}</Text>}
    </>
  );
}
export function Challenge({ p }: { p: Puzzle }) {
  const [caption, set] = useState("Copy challenge link");
  if (!["classic", "trail", "daily"].includes(p.mode)) return null;
  const url =
    (Platform.OS === "web"
      ? window.location.origin + window.location.pathname
      : process.env.EXPO_PUBLIC_SHARE_URL || "bloom://play") +
    "?puzzle=" +
    encodeURIComponent(p.key);
  return (
    <Btn
      title={caption}
      icon="share"
      action={() =>
        Clipboard.setStringAsync(url)
          .then((ok) => set(ok ? "Link copied" : "Clipboard unavailable"))
          .catch(() => set("Clipboard unavailable"))
      }
    />
  );
}
export function Card({ selection }: { selection: Selection }) {
  const { p, b } = selection,
    ref = useRef<View>(null);
  const w = Math.floor(Math.min(350, useWindowDimensions().width - 76) / 4) * 4;
  const [msg, say] = useState("");
  return (
    <>
      <View
        ref={ref}
        collapsable={false}
        style={{
          width: w,
          height: w * 1.25,
          overflow: "hidden",
          backgroundColor: t.paper,
        }}
      >
        <ImageBackground
          imageStyle={{ width: "100%", height: "100%" }}
          source={require("../../../../assets/images/lake.png")}
          style={{ flex: 1, padding: w * 0.06, justifyContent: "center" }}
        >
          <View
            style={{
              backgroundColor: "#fffdf1ef",
              alignItems: "center",
              paddingVertical: w * 0.06,
              borderRadius: 110,
              borderWidth: 2,
              borderColor: "#dcbd80",
              gap: w * 0.025,
            }}
          >
            <Text style={ui.over}>B L O O M</Text>
            <Flower seed={b.seed} layer size={w * 0.5} />
            <Text style={[s.heading, { fontSize: w * 0.08 }]}>
              {name(b.seed)}
            </Text>
            <Text style={ui.small}>
              {p.title} · {b.path.length} moves
            </Text>
          </View>
        </ImageBackground>
      </View>
      <Btn
        title="Save flower postcard"
        active
        action={() =>
          ref.current &&
          postcard(ref.current)
            .then(() => say("Postcard ready"))
            .catch(() => say("Could not save the postcard."))
        }
      />
      {!!msg && <Text style={ui.small}>{msg}</Text>}
    </>
  );
}
export function Details({
  selection,
  save,
  start,
  show,
  card,
}: {
  selection: Selection;
  save: Save;
  start: (p: Puzzle) => void;
  show: (s: Selection) => void;
  card: () => void;
}) {
  const { p, b } = selection,
    entry = save.records[p.key];
  return (
    <>
      <Heading title={name(b.seed)} label={p.title} />
      <Flower seed={b.seed} layer size={142} />
      <Text style={s.text}>
        Best {entry.best} · {b.path.length} moves{b.guided ? " · Guided" : ""}
      </Text>
      <Text style={ui.small}>{b.path.map(label).join(" → ")}</Text>
      <View style={s.row}>
        {entry.flowers.map((f, i) => (
          <Btn
            key={i}
            access={"Solution " + (i + 1)}
            active={f === b}
            action={() => show({ p, b: f })}
          >
            <Flower layer seed={f.seed} size={38} />
          </Btn>
        ))}
      </View>
      <Btn title="Postcard" active action={card} />
      <Challenge p={p} />
      <Btn title="Replay level" action={() => start(p)} />
    </>
  );
}
export function Album({
  save,
  show,
}: {
  save: Save;
  show: (s: Selection) => void;
}) {
  const [page, turn] = useState(0);
  const entries = Object.entries(save.records).reverse();
  return (
    <>
      <Heading label="Flower library" title="My collection" />
      <Text style={ui.small}>
        {entries.length} puzzles · Tap a bloom for its solutions.
      </Text>
      <View style={s.row}>
        {entries.slice(page * 20, page * 20 + 20).map(([key, entry]) => {
          const p = fromKey(key),
            b = entry.flowers[0];
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={p.title}
              onPress={() => show({ p, b })}
              style={{ width: 92, alignItems: "center", paddingVertical: 8 }}
            >
              <Flower layer seed={b.seed} size={64} />
              <Text style={ui.small}>{p.title}</Text>
            </Pressable>
          );
        })}
      </View>
      {entries.length > 20 && (
        <View style={s.row}>
          <Btn
            title="Previous"
            disabled={!page}
            action={() => turn(page - 1)}
          />
          <Btn
            title="Next"
            disabled={(page + 1) * 20 >= entries.length}
            action={() => turn(page + 1)}
          />
        </View>
      )}
    </>
  );
}
