import { Pager } from "../../../components/Pager";
import React, { useState } from "react";
import { View, Text } from "react-native";
import { campaign, meadow } from "../../../content/catalog";
import { Heading, ui } from "../../../components/layout";
import { SegmentedTabs } from "../../../components/SegmentedTabs";
import { useScreenTab } from "../../../navigation/tabState";
import { Btn, s } from "../../../components/controls";
import { Flower, Icon } from "../../../components/art";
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
  const [section, select] = useState(Math.floor(current / 10));
  const [tab, setTab] = useScreenTab<"mastery" | "milestones">(
    "discoveries",
    "mastery",
  );
  const { levels, gold, replay } = meadowMastery(save.records, section);
  const next = levels.at(-1)!.p.i + 1;
  const last = Math.floor(Math.max(current, ...save.order) / 10);
  const unlockedGoals = goals.filter(([count]) => count <= n).length;

  return (
    <>
      <Heading
        title="Discoveries"
        label={n + " / " + campaign.length + " planted"}
      />

      <SegmentedTabs
        active={tab}
        onSelect={setTab}
        items={[
          { key: "mastery", label: "Mastery", icon: "star" },
          {
            key: "milestones",
            label: "Milestones",
            icon: "garden",
            badge: `${unlockedGoals}/${goals.length}`,
          },
        ]}
      />

      {tab === "mastery" ? (
        <View style={{ width: "100%", gap: 11, alignItems: "center" }}>
          <View
            style={{
              width: "100%",
              borderRadius: 22,
              borderWidth: 2,
              borderColor: "#543115",
              backgroundColor: "#8c5627",
              padding: 3.5,
              boxShadow: "0 4px 0 #4a2a12, 0 8px 12px #0b332828",
            }}
          >
            <View
              style={{
                width: "100%",
                borderRadius: 18,
                borderWidth: 1.2,
                borderColor: "#ffe19a55",
                backgroundColor: "#114f3d",
                padding: 14,
                gap: 11,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: "BloomDisplay",
                    fontSize: 21,
                    color: "#fffdf6",
                    flexShrink: 1,
                  }}
                >
                  {meadow(section)}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 5,
                    backgroundColor: "#082d23",
                    borderRadius: 99,
                    borderWidth: 1,
                    borderColor: "#ffe19a55",
                    paddingHorizontal: 10,
                    paddingVertical: 3,
                  }}
                >
                  <Icon icon="star" size={12} color={t.gold} />
                  <Text
                    style={{
                      fontFamily: t.body,
                      fontSize: 12,
                      fontWeight: "700",
                      color: "#ffe58f",
                    }}
                  >
                    {gold}/10 gold
                  </Text>
                </View>
              </View>

              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  backgroundColor: "#082e2488",
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: "#ffe19a33",
                  paddingHorizontal: 10,
                  paddingVertical: 10,
                }}
              >
                {levels.map(({ p, best, gold: isGold }) => (
                  <View
                    key={p.key}
                    accessible
                    accessibilityLabel={
                      p.title +
                      (isGold ? ", gold" : best ? ", planted" : ", unplayed")
                    }
                    style={{
                      width: 19,
                      height: 23,
                      borderTopLeftRadius: 17,
                      borderBottomRightRadius: 17,
                      borderWidth: 1.2,
                      borderColor: isGold ? "#7a4a12" : "#07261e",
                      backgroundColor: isGold
                        ? "#ffd24c"
                        : best
                          ? "#67bd91"
                          : "#1e5c4a",
                    }}
                  />
                ))}
              </View>

              <Text
                style={{
                  fontFamily: t.body,
                  fontSize: 12.5,
                  color: "#bce8d1",
                  textAlign: "center",
                }}
              >
                Levels {next - 9}–{next} ·{" "}
                {gold === levels.length
                  ? "Meadow mastered!"
                  : "Earn a gold petal for each shortest route."}
              </Text>

              {replay && (
                <Btn
                  icon="restart"
                  title={
                    "Replay " + replay.p.title + " · Gold in " + replay.par
                  }
                  style={{
                    backgroundColor: "#ffce49",
                    borderColor: "#603e22",
                  }}
                  action={() => start(replay.p)}
                />
              )}
            </View>
          </View>

          {last > 0 && <Pager page={section} pages={last + 1} turn={select} />}

          <Text style={ui.small}>
            {meadow(Math.max(0, Math.ceil(n / 10) - 1))} · A new meadow opens
            every ten plants.
          </Text>
        </View>
      ) : (
        <View style={{ width: "100%", gap: 9 }}>
          {goals.map(([count, title]) => {
            const unlocked = count <= n;
            return (
              <View
                key={count}
                style={[ui.tile, !unlocked && { opacity: 0.72 }]}
                accessible
                accessibilityLabel={
                  title +
                  (unlocked
                    ? ", unlocked"
                    : ", unlocks at " + count + " plants")
                }
              >
                <View
                  style={[
                    ui.badge,
                    { backgroundColor: unlocked ? "#eef6e8" : "#efe7cb" },
                  ]}
                >
                  {unlocked ? (
                    <Flower seed={count} size={36} />
                  ) : (
                    <Text style={[s.text, { fontSize: 14, fontWeight: "700" }]}>
                      {count}
                    </Text>
                  )}
                </View>
                <Text style={[ui.lead, { flex: 1 }]}>{title}</Text>
                <View
                  style={{
                    backgroundColor: unlocked ? "#dff5e3" : "#f3ebd4",
                    borderRadius: 99,
                    paddingHorizontal: 9,
                    paddingVertical: 3,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: t.body,
                      fontSize: 11,
                      fontWeight: "700",
                      color: unlocked ? "#125542" : "#6b5026",
                    }}
                  >
                    {unlocked ? "Unlocked" : `${count} plants`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </>
  );
}
