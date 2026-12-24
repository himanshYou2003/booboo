import { Pager } from "../../../components/Pager";
import React from "react";
import { View, Text } from "react-native";
import { campaign, meadow } from "../../../content/catalog";
import { Heading, ui } from "../../../components/layout";
import { Btn, s } from "../../../components/controls";
import { Flower } from "../../../components/art";
import { t } from "../../../components/theme";
import { goals } from "../../../content/discoveries";
import type { ScreenProps } from "../../../hooks/useGame";
import { meadowMastery } from "../../../progress/mastery";
export function Discoveries({
  save,
  start,
}: Pick<ScreenProps, "save" | "start">) {
  const n = save.order.length;
  const current =
    save.current.mode === "classic" ? save.current.i : (save.order[n - 1] ?? 0);
  const [section, select] = React.useState(Math.floor(current / 10));
  const { levels, gold, replay } = meadowMastery(save.records, section);
  const next = levels.at(-1)!.p.i + 1;
  const last = Math.floor(Math.max(current, ...save.order) / 10);
  return (
    <>
      <Heading
        title="Discoveries"
        label={n + " / " + campaign.length + " planted"}
      />
      <View style={s.panel}>
        <Text style={ui.lead}>Meadow mastery · {gold}/10 gold</Text>
        <Text style={s.text}>{meadow(section)}</Text>
        {last > 0 && <Pager page={section} pages={last + 1} turn={select} />}
        <View style={[s.row, { gap: 4 }]}>
          {levels.map(({ p, best, gold }) => (
            <View
              key={p.key}
              accessible
              accessibilityLabel={
                p.title + (gold ? ", gold" : best ? ", planted" : ", unplayed")
              }
              style={{
                width: 19,
                height: 23,
                borderTopLeftRadius: 17,
                borderBottomRightRadius: 17,
                borderWidth: 1,
                borderColor: t.ink,
                backgroundColor: gold ? t.gold : best ? "#67bd91" : t.paper,
              }}
            />
          ))}
        </View>
        <Text style={ui.small}>
          Levels {next - 9}–{next} ·{" "}
          {gold === levels.length
            ? "Meadow mastered!"
            : "Earn a gold petal for each shortest route."}
        </Text>
        {replay && (
          <Btn
            icon="restart"
            title={"Replay " + replay.p.title + " · Gold in " + replay.par}
            action={() => start(replay.p)}
          />
        )}
      </View>
      {goals.map(([count, title]) => (
        <View
          key={count}
          style={ui.tile}
          accessible
          accessibilityLabel={
            title +
            (count <= n ? ", unlocked" : ", unlocks at " + count + " plants")
          }
        >
          <View
            style={[
              ui.badge,
              { backgroundColor: count <= n ? "transparent" : t.sage },
            ]}
          >
            {count <= n ? (
              <Flower seed={count} size={40} />
            ) : (
              <Text style={s.text}>{count}</Text>
            )}
          </View>
          <Text style={[ui.lead, { flex: 1 }]}>{title}</Text>
        </View>
      ))}
      <Text style={ui.small}>
        {meadow(Math.max(0, Math.ceil(n / 10) - 1))} · A new meadow opens every
        ten plants.
      </Text>
    </>
  );
}
