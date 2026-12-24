import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "../../../components/art";
import { t } from "../../../components/theme";
import { campaign } from "../../../content/catalog";
import {
  lastLevel,
  perSection,
  region,
  sectionOf,
  sectionStart,
} from "../../levelMap/utils/trail";

export function GardenPager({
  page,
  onPage,
  night,
  planted,
}: {
  page: number;
  onPage: (page: number, level?: number) => void;
  night: boolean;
  planted: number;
}) {
  const [input, setInput] = useState<string | null>(null);
  const first = sectionStart(page);
  const last = Math.min(first + perSection - 1, lastLevel);
  const name = region(page);
  const caption = `Levels ${first}–${last} · ${planted} planted`;
  const color = night ? t.paper : t.ink;
  const muted = night ? t.sage : t.muted;
  const valid = /^[1-9]\d*$/.test(input ?? "") && Number(input) <= lastLevel;

  function turn(next: number, level?: number) {
    setInput(null);
    onPage(next, level);
  }
  function submit() {
    if (valid) turn(sectionOf(Number(input)), Number(input));
  }
  function button(
    label: string,
    action: () => void,
    disabled = false,
    icon?: "back" | "next",
  ) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={action}
        style={({ pressed }) => [
          styles.button,
          { opacity: disabled ? 0.35 : pressed ? 0.6 : 1 },
        ]}
      >
        {icon ? (
          <Icon icon={icon} color={color} />
        ) : (
          <Text style={[styles.action, { color }]}>{label}</Text>
        )}
      </Pressable>
    );
  }

  return (
    <View style={styles.pager}>
      <View style={styles.row}>
        {button("Previous meadow", () => turn(page - 1), page <= 0, "back")}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jump to garden level"
          accessibilityValue={{ text: name + ", " + caption }}
          accessibilityState={{ expanded: input !== null }}
          onPress={() => setInput(input === null ? "" : null)}
          style={styles.center}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Text
              style={[
                { flexShrink: 1 },
                styles.name,
                { color, fontSize: name.length > 16 ? 18 : 22 },
              ]}
            >
              {name}
            </Text>
            <Icon icon="down" size={14} color={color} />
          </View>
          <Text style={[styles.caption, { color: muted }]}>{caption}</Text>
        </Pressable>
        {button(
          "Next meadow",
          () => turn(page + 1),
          page >= sectionOf(lastLevel),
          "next",
        )}
      </View>
      {input !== null && (
        <>
          <View style={styles.row}>
            <TextInput
              autoFocus
              accessibilityLabel="Garden level"
              keyboardType="number-pad"
              returnKeyType="go"
              maxLength={String(lastLevel).length}
              placeholder="Level number"
              placeholderTextColor={muted}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={submit}
              style={[styles.input, { color, borderBottomColor: muted }]}
            />
            {button("Go", submit, !valid)}
          </View>
          {input !== "" && !valid && (
            <Text accessibilityRole="alert" style={[styles.caption, { color }]}>
              Enter a level from 1 to {lastLevel}.
            </Text>
          )}
          <View style={styles.row}>
            {button("Classic", () => turn(0))}
            {button("Endless", () => turn(sectionOf(campaign.length + 1)))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pager: { width: "100%", maxWidth: 390, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  button: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  center: { flex: 1, minWidth: 0, minHeight: 44, justifyContent: "center" },
  name: { fontFamily: t.title, textAlign: "center" },
  caption: { fontFamily: t.body, fontSize: 13, textAlign: "center" },
  action: { fontFamily: t.body, fontSize: 16 },
  input: {
    flex: 1,
    maxWidth: 170,
    minHeight: 44,
    borderBottomWidth: 1,
    fontFamily: t.body,
    fontSize: 16,
    textAlign: "center",
  },
});
