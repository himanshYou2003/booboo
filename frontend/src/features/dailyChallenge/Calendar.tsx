import React, { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { Btn, s } from "../../components/controls";
import { Flower } from "../../components/art";
import { ui } from "../../components/layout";
import { t } from "../../components/theme";
import { puzzle, type Puzzle } from "../../content/catalog";
import type { Save } from "../../progress/game";
import { worlds } from "../living/landscape";
const epoch = Date.UTC(2026, 11, 1);
const dayMs = 86400000;

export function Calendar({
  records,
  day,
  start,
}: {
  records: Save["records"];
  day: number;
  start: (p: Puzzle) => void;
}) {
  const [offset, turn] = useState(0);
  const now = new Date(epoch + day * dayMs);
  const first = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1),
  );
  const firstDay = (first.getTime() - epoch) / dayMs;
  const leading = (first.getUTCDay() + 6) % 7;
  const days = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const title = first.toLocaleString("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
  const week = Math.floor(day / 7);
  const collection = Array.from({ length: 7 }, (_, i) =>
    week * 7 + i <= day
      ? records["daily/" + (week * 7 + i)]?.flowers[0]
      : undefined,
  );
  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        gap: 9,
        paddingVertical: 12,
      }}
    >
      <Text style={ui.over}>This week · {worlds[week % 8][0]}</Text>
      <View style={[s.row, { gap: 3 }]}>
        {collection.map((b, i) => (
          <View
            key={i}
            style={{
              width: 30,
              height: 30,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: worlds[week % 8][3],
              borderRadius: 15,
            }}
          >
            {b ? (
              <Flower layer seed={b.seed} size={28} />
            ) : (
              <Text style={ui.small}>{i + 1}</Text>
            )}
          </View>
        ))}
      </View>
      <View style={s.row}>
        <Btn
          title="‹"
          access="Previous month"
          disabled={firstDay <= 0}
          action={() => turn(offset - 1)}
        />
        <Text style={s.text}>{title}</Text>
        <Btn
          title="›"
          access="Next month"
          disabled={offset >= 0}
          action={() => turn(offset + 1)}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", width: "100%" }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((v, i) => (
          <Text key={i} style={[ui.small, { width: "14.28%" }]}>
            {v}
          </Text>
        ))}
        {Array.from({ length: leading + days }, (_, i) => {
          const j = i - leading;
          if (j < 0) return <View key={i} style={{ width: "14.28%" }} />;
          const p = puzzle("daily", firstDay + j);
          const flower = p.i <= day ? records[p.key]?.flowers[0] : undefined;
          const locked = p.i > day;
          return (
            <Pressable
              key={i}
              disabled={locked}
              accessibilityRole="button"
              accessibilityLabel={
                "Calendar " + p.title + (flower ? ", planted" : "")
              }
              onPress={() => start(p)}
              style={{
                width: "14.28%",
                height: 44,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                opacity: locked ? 0.45 : 1,
                backgroundColor: p.i === day ? t.gold : "transparent",
              }}
            >
              {flower ? (
                <Flower seed={flower.seed} size={31} />
              ) : (
                <Text style={s.text}>{j + 1}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
