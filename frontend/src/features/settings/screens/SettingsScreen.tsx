import React, { useState } from "react";
import { Text, View, Pressable, Switch, StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { Companion } from "../../../components/Companion";
import { CoinBadge, CoinIcon } from "../../../components/CoinBadge";
import {
  companions,
  companionFor,
  type CompanionId,
} from "../../../content/companions";
import {
  companionItemId,
  companionPowers,
  isCompanionUnlocked,
  marketById,
} from "../../../content/market";
import { buyMarketItem, coinBalance, formatCoins } from "../../../progress/coins";
import { t } from "../../../components/theme";
import { Btn, s } from "../../../components/controls";
import { ui } from "../../../components/layout";
import type { ScreenProps } from "../../../hooks/useGame";

const settings = [
  { key: "sound", title: "Sound", note: "Melodies and move sounds" },
  { key: "vibrate", title: "Vibration", note: "Feedback on each move" },
] as const;

function SettingIcon({ kind }: { kind: (typeof settings)[number]["key"] }) {
  return (
    <Svg
      width={32}
      height={32}
      viewBox="0 0 32 32"
      stroke={t.ink}
      strokeWidth={2}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {kind === "sound" ? (
        <>
          <Path d="M3 11H9L17 5V27L9 21H3Z" fill="#ffd15b" />
          <Path d="M21 11Q26 16 21 21M25 7Q34 16 25 25" />
        </>
      ) : (
        <>
          <Rect x={9} y={4} width={14} height={24} rx={3} fill="#a2dcff" />
          <Path d="M15 24H17M5 11V21M27 11V21M1 14V18M31 14V18" />
        </>
      )}
    </Svg>
  );
}

export function SettingsScreen({
  save,
  set,
  go,
}: Pick<ScreenProps, "save" | "set" | "go">) {
  const current = companionFor(save.companion);
  const [inspect, setInspect] = useState<CompanionId | null>(null);
  const balance = coinBalance(save);
  const lockedItem = inspect ? marketById[companionItemId(inspect)] : undefined;
  return (
    <View style={styles.page}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <Text accessibilityRole="header" style={[s.heading, styles.heading, { marginBottom: 0 }]}>
          Settings
        </Text>
        <CoinBadge coins={balance} onPress={() => go("market")} />
      </View>
      <View style={styles.cardGroup}>
        {settings.map(({ key, title, note }, index) => (
          <View key={key} style={[styles.row, index > 0 && styles.divider]}>
            <View style={styles.iconWell}>
              <SettingIcon kind={key} />
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.note}>{note}</Text>
            </View>
            <Switch
              accessibilityLabel={title}
              accessibilityHint={note}
              value={save[key]}
              trackColor={{ false: "#99ad96", true: t.forest }}
              thumbColor={save[key] ? t.gold : t.paper}
              ios_backgroundColor="#99ad96"
              onValueChange={(value) =>
                set((prev) => ({ ...prev, [key]: value }))
              }
            />
          </View>
        ))}
        <View style={[styles.row, styles.divider]}>
          <View style={styles.iconWell}>
            <Companion id={current.id} size={46} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>Show {current.name}</Text>
            <Text style={styles.note}>
              {companionPowers[current.id].title} · {companionPowers[current.id].summary}
            </Text>
          </View>
          <Switch
            accessibilityLabel={"Show " + current.name}
            accessibilityHint="Show your companion throughout the game"
            value={save.pip}
            trackColor={{ false: "#99ad96", true: t.forest }}
            thumbColor={save.pip ? t.gold : t.paper}
            ios_backgroundColor="#99ad96"
            onValueChange={(pip) => set((prev) => ({ ...prev, pip }))}
          />
        </View>
      </View>
      <Text accessibilityRole="header" style={styles.choose}>
        Choose your companion
      </Text>
      {lockedItem && inspect && !isCompanionUnlocked(save, inspect) && (
        <View
          style={{
            backgroundColor: "#fff8db",
            borderRadius: 18,
            padding: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: "#d9a54a88",
            gap: 8,
            alignItems: "center",
          }}
        >
          <View style={ui.line}>
            <Companion id={inspect} size={46} />
            <View style={{ flex: 1 }}>
              <Text style={ui.lead}>{lockedItem.title}</Text>
              <Text style={[ui.small, { textAlign: "left" }]}>
                {lockedItem.description}
              </Text>
              {lockedItem.powerTitle && lockedItem.powerSummary && (
                <Text
                  style={[
                    ui.small,
                    { textAlign: "left", color: "#6c3f0d", marginTop: 2 },
                  ]}
                >
                  ✦ {lockedItem.powerTitle}: {lockedItem.powerSummary}
                </Text>
              )}
            </View>
          </View>
          <View style={s.row}>
            <Btn
              title={
                balance >= lockedItem.price
                  ? `Unlock · ${formatCoins(lockedItem.price)}`
                  : `Need ${formatCoins(lockedItem.price - balance)} more`
              }
              active={balance >= lockedItem.price}
              disabled={balance < lockedItem.price}
              action={() => {
                set((prev) => ({
                  ...buyMarketItem(prev, lockedItem.id),
                  companion: inspect,
                  pip: true,
                }));
                setInspect(null);
              }}
            />
            <Btn title="Market" action={() => go("market")} />
            <Btn title="Close" action={() => setInspect(null)} />
          </View>
        </View>
      )}
      <View style={styles.rosterCard}>
        <View style={styles.grid}>
          {companions.map(({ id, name, species }) => {
            const selected = current.id === id;
            const unlocked = isCompanionUnlocked(save, id);
            const item = marketById[companionItemId(id)];
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityLabel={
                  name +
                  ", " +
                  species +
                  (unlocked ? "" : `, locked, ${item?.price ?? 0} coins`)
                }
                accessibilityState={{ selected }}
                aria-pressed={selected}
                onPress={() => {
                  if (unlocked) {
                    setInspect(null);
                    set((prev) => ({ ...prev, companion: id }));
                  } else {
                    setInspect(id);
                  }
                }}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && { opacity: 0.72 },
                ]}
              >
                <View style={{ opacity: unlocked ? 1 : 0.45 }}>
                  <Companion id={id} size={46} />
                </View>
                <Text
                  numberOfLines={1}
                  style={[styles.label, selected && styles.active]}
                >
                  {name}
                </Text>
                {!unlocked && item && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <CoinIcon size={10} />
                    <Text style={{ fontSize: 9.5, color: "#7a4812", fontWeight: "700" }}>
                      {formatCoins(item.price)}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 360 },
  heading: { fontFamily: "BloomDisplay", fontSize: 32, marginBottom: 8 },
  cardGroup: {
    backgroundColor: "#fffdf5",
    borderRadius: 22,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    paddingHorizontal: 12,
    paddingVertical: 4,
    boxShadow: "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
  },
  iconWell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eef6e8",
    borderWidth: 1.2,
    borderColor: "#25573622",
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 62,
    paddingVertical: 10,
  },
  choose: {
    fontFamily: "BloomDisplay",
    fontSize: 21,
    textAlign: "center",
    color: t.ink,
    marginTop: 14,
    marginBottom: 10,
  },
  rosterCard: {
    backgroundColor: "#fffdf5",
    borderRadius: 22,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    padding: 10,
    boxShadow: "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 8 },
  option: {
    width: "20%",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
    borderRadius: 14,
  },
  optionSelected: {
    backgroundColor: "#e6f5e6",
    borderWidth: 1.2,
    borderColor: "#2e7d5555",
  },
  label: {
    fontFamily: t.body,
    color: t.ink,
    fontSize: 12,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 10,
    overflow: "hidden",
  },
  active: { backgroundColor: t.forest, color: t.paper },
  divider: { borderTopColor: "#32644024", borderTopWidth: 1 },
  copy: { flex: 1, gap: 2 },
  title: { fontFamily: t.body, fontSize: 16.5, color: t.ink },
  note: { fontFamily: t.body, fontSize: 13, color: t.muted },
});
