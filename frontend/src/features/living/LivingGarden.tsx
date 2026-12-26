import React, { useMemo, useState } from "react";
import {
  Text,
  View,
  TextInput,
  Pressable,
  useWindowDimensions,
} from "react-native";
import type { ScreenProps } from "../../hooks/useGame";
import type { Save } from "../../progress/game";
import type { World } from "../../progress/world";
import { companionFor } from "../../content/companions";
import { normalizePlayerName } from "../../content/playerName";
import { gardenName as name, GardenFlower } from "./SeasonArt";
import { Resident, Relic } from "./GardenLife";
import {
  guardianPairs,
  pairIndex,
  selectedGuardian,
  displayGuardian,
  nextDiscovery,
  uncover,
} from "./landscape";
import { Flower } from "../../components/art";
import { Btn, s } from "../../components/controls";
import { Heading, Tile, ui } from "../../components/layout";
import { HorizontalStrip } from "../../components/HorizontalStrip";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { useScreenTab } from "../../navigation/tabState";
import { Pager } from "../../components/Pager";
import { t } from "../../components/theme";
import { guardianRewards } from "../adventure/catalog";
import { seasonalFlowers, seasonalVisitors } from "../../content/season";
import { plantPrize } from "../botany/weeklyGoals";
import { usePlayer } from "../symphony/Symphony";
import { TrophyRoom } from "../trophies/TrophyRoom";
import { pinned,displaySet,type Trophy } from "../../engine/trophies";
import { GardenStories } from "../stories/Stories";
import { GardenScene } from "./GardenScene";
import { CoinIcon } from "../../components/CoinBadge";
import { coinBalance, formatCoins } from "../../progress/coins";
import { marketById, type MarketItem } from "../../content/market";
import {
  accessories,
  arrange,
  evolution,
  features,
  inventory,
  milestones,
  ornaments,
  planting,
  weather,
  worlds,
} from "./landscape";
export { GardenScene };

type Editor = { save: Save; change: (patch: World) => void };
function Arrange({
  save,
  change,
  slot,
  select,
}: Editor & { slot: number; select: (i: number) => void }) {
  const [page, turn] = useState(0);
  const seeds = useMemo(
    () => inventory(save),
    [
      save.records,
      save.crosses,
      save.world?.hybrids,
      save.world?.rewards,
      save.world?.stages,
      save.world?.treasures,
    ],
  );
  const slots = planting(save);
  const pages = Math.ceil(seeds.length / 10);
  if (!seeds.length)
    return (
      <Text style={ui.small}>Solve a puzzle to grow your first flower.</Text>
    );
  return (
    <View style={{ width: "100%", gap: 10, alignItems: "center" }}>
      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Text style={[ui.over, { textAlign: "left" }]}>
          Tap a spot above · Pick a flower
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          style={{
            fontFamily: t.body,
            fontSize: 12,
            fontWeight: "700",
            color: "#125542",
            maxWidth: "46%",
          }}
        >
          {slots[slot] === undefined ? "Empty spot" : name(slots[slot])}
        </Text>
      </View>

      <View
        style={{
          width: "100%",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 8,
          backgroundColor: "#f5f1e1",
          borderRadius: 16,
          padding: 10,
          borderWidth: 1,
          borderColor: "#7c4f2a28",
        }}
      >
        {seeds.slice(page * 10, page * 10 + 10).map((seed, i) => {
          const selected = slots[slot] === seed;
          return (
            <Pressable
              key={seed}
              accessibilityRole="button"
              accessibilityLabel={
                "Plant " + name(seed) + ", flower " + (page * 10 + i + 1)
              }
              accessibilityState={{ selected }}
              onPress={() => change({ slots: arrange(slots, slot, seed) })}
              style={({ pressed }) => ({
                padding: 4,
                borderRadius: 28,
                borderWidth: selected ? 2 : 0,
                borderColor: selected ? "#c88625" : "transparent",
                opacity: pressed ? 0.7 : 1,
                backgroundColor: selected ? "#ffe58f" : "transparent",
              })}
            >
              <GardenFlower size={42} seed={seed} />
            </Pressable>
          );
        })}
      </View>

      {pages > 1 && <Pager page={page} pages={pages} turn={turn} />}
      <Btn
        title="Use newest Classic flowers"
        icon="restart"
        style={{ minHeight: 38 }}
        action={() => {
          select(0);
          change({ slots: [], trophies: [] });
        }}
      />
    </View>
  );
}
function CompanionEditor({
  save,
  change,
  toggle,
}: Editor & { toggle: () => void }) {
  const [nickname, edit] = useState(save.world?.nickname ?? "");
  const clean = normalizePlayerName(nickname);
  const { tier, n, accessory } = features(save);
  const next = evolution[tier + 1];
  const active = save.world?.nickname || companionFor(save.companion).name;
  const unlockedAccessories = useMemo(
    () =>
      [...new Set(save.world?.unlocked ?? [])]
        .filter((id) => id.startsWith("accessory_"))
        .map((id) => marketById[id])
        .filter((item): item is MarketItem => !!item),
    [save.world?.unlocked],
  );
  return (
    <View style={{ width: "100%", gap: 11 }}>
      <View
        style={{
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#eef6e8",
          borderRadius: 14,
          paddingHorizontal: 11,
          paddingVertical: 9,
          borderWidth: 1,
          borderColor: "#25573626",
          gap: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={[s.text, { textAlign: "left", fontWeight: "700" }]}>
            {active} · {evolution[tier][1]}
          </Text>
          {next && (
            <Text style={[ui.small, { textAlign: "left", fontSize: 12 }]}>
              {next[1]} at {next[0]} Classic flowers
            </Text>
          )}
        </View>
        <Btn
          title={save.pip ? "Hide companion" : "Show companion"}
          style={{ minHeight: 34, paddingHorizontal: 10 }}
          action={toggle}
        />
      </View>

      <View style={{ width: "100%", gap: 6 }}>
        <Text style={[ui.over, { textAlign: "left" }]}>Nickname</Text>
        <View style={ui.line}>
          <TextInput
            value={nickname}
            onChangeText={edit}
            maxLength={20}
            accessibilityLabel="Companion nickname"
            placeholder="Companion nickname"
            placeholderTextColor={t.muted}
            style={[ui.input, { flex: 1, minHeight: 44 }]}
          />
          <Btn
            active
            title="Save"
            style={{ minHeight: 44 }}
            disabled={
              (!clean && !!nickname.trim()) ||
              (clean ?? "") === (save.world?.nickname ?? "")
            }
            action={() => {
              change({ nickname: clean });
              edit(clean ?? "");
            }}
          />
        </View>
        {!!nickname.trim() && !clean && (
          <Text style={[ui.small, { textAlign: "left" }]}>
            Enter a name using letters and spaces.
          </Text>
        )}
      </View>

      <View style={{ width: "100%", gap: 6 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={[ui.over, { textAlign: "left" }]}>Accessories</Text>
          {accessories.find(([min]) => min > n) && (
            <Text style={[ui.small, { fontSize: 11.5 }]}>
              Next at {accessories.find(([min]) => min > n)?.[0]} plants
            </Text>
          )}
        </View>
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            rowGap: 7,
          }}
        >
          {accessories.map(([min, title], i) =>
            n >= min ? (
              <Pressable
                key={title}
                accessibilityRole="button"
                accessibilityLabel={title}
                accessibilityState={{ selected: accessory === i }}
                onPress={() => change({ accessory: i })}
                style={({ pressed }) => ({
                  width: "48.5%",
                  minHeight: 36,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 8,
                  backgroundColor: accessory === i ? "#125542" : "#f5f1e1",
                  borderWidth: 1.3,
                  borderColor: accessory === i ? "#0c382c" : "#7c4f2a33",
                  opacity: pressed ? 0.78 : 1,
                })}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: t.body,
                    fontSize: 12,
                    fontWeight: "700",
                    color: accessory === i ? "#fff7d6" : t.ink,
                  }}
                >
                  {title}
                </Text>
              </Pressable>
            ) : null,
          )}
        </View>
      </View>

      {unlockedAccessories.length > 0 && (
        <View style={{ width: "100%", gap: 6 }}>
          <Text style={[ui.over, { textAlign: "left" }]}>
            Market Accessories
          </Text>
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 7,
            }}
          >
            {unlockedAccessories.map((item) => {
              const worn = save.world?.marketAccessory === item.targetId;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  accessibilityState={{ selected: worn }}
                  onPress={() =>
                    change({
                      marketAccessory: worn ? undefined : item.targetId,
                    })
                  }
                  style={({ pressed }) => ({
                    width: "48.5%",
                    minHeight: 36,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 8,
                    backgroundColor: worn ? "#125542" : "#f5f1e1",
                    borderWidth: 1.3,
                    borderColor: worn ? "#0c382c" : "#7c4f2a33",
                    opacity: pressed ? 0.78 : 1,
                  })}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: t.body,
                      fontSize: 12,
                      fontWeight: "700",
                      color: worn ? "#fff7d6" : t.ink,
                    }}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

function GardenMusic({ world }: { world: World }) {
  const { step, perform, stop } = usePlayer();
  const tracks = world.soundtrack;
  if (!tracks?.length) return null;
  return (
    <Btn
      icon="sound"
      title={step >= 0 ? "Stop soundtrack" : "Play soundtrack"}
      action={
        step >= 0
          ? stop
          : () =>
              perform(
                world.duet ? tracks.slice(-2) : tracks,
                world.duet,
                world.tempo,
              )
      }
    />
  );
}

export function LivingGarden({ save, set, go, reduced, user, start }: ScreenProps) {
  const [room, inspect] = useState<Trophy | "all">();
  const trophies = pinned(save);
  const setName = displaySet(trophies, save.world?.slots);
  const [edit, open] = useState("");
  const [slot, setSlot] = useState(0);
  const [section, setSection] = useScreenTab<"garden" | "spaces">(
    "living",
    "garden",
  );
  const { width } = useWindowDimensions();
  const seedsCount = useMemo(
    () => inventory(save).length,
    [
      save.records,
      save.crosses,
      save.world?.hybrids,
      save.world?.rewards,
      save.world?.stages,
      save.world?.treasures,
    ],
  );
  const maxSlot = Math.min(5, planting(save).length + 1, seedsCount);
  const w = Math.min(width - 2 * t.spacing.gutter, t.spacing.panel) - 16;
  const { season, n, sky, stage, claimed, guardians, decor, tier } =
    features(save);
  const [title, , , , , , motif] = worlds[season];
  const next = milestones[stage];

  // Discovery happens automatically. The player chooses whether to transplant.
  const [discovery, showDiscovery] = useState<number | undefined>(() =>
    nextDiscovery(save),
  );
  const hidden = save.pip ? discovery : undefined;
  React.useEffect(() => {
    if (hidden === undefined) return;
    const timer = setTimeout(
      () => set((prev) => uncover(prev, hidden)),
      reduced ? 0 : 1410,
    );
    return () => clearTimeout(timer);
  }, [hidden, reduced, set]);
  const friends = guardianRewards(save.world?.stages);
  const pet = save.world?.nickname || companionFor(save.companion).name;
  const unlockedProps = useMemo(
    () =>
      [...new Set(save.world?.unlocked ?? [])]
        .filter((id) => id.startsWith("prop_"))
        .map((id) => marketById[id])
        .filter((item): item is MarketItem => !!item),
    [save.world?.unlocked],
  );
  const change = (patch: World) =>
    set((prev) => ({ ...prev, world: { ...prev.world, ...patch } }));
  return (
    <>
      <Heading title={title} label={`My garden · ${n} planted`} />
      <SegmentedTabs
        active={section}
        onSelect={setSection}
        items={[
          { key: "garden", label: "My Garden", icon: "garden" },
          { key: "spaces", label: "Spaces", icon: "star", badge: n > 0 ? 6 : 5 },
        ]}
      />
      {section === "garden" && (
        <>
          <View
            style={{
              borderRadius: 24,
              borderWidth: 2.5,
              borderColor: "#fff8e1",
              overflow: "hidden",
              boxShadow: "0 4px 10px #14443228",
            }}
          >
            <GardenScene
              save={save}
              width={w}
              reduced={reduced}
              hidden={hidden}
              trophies={trophies}
              trophySet={setName}
              onInspectTrophy={inspect}
              selectedSlot={edit === "Arrange" && maxSlot > 0 ? slot : undefined}
              onSelectSlot={edit === "Arrange" && maxSlot > 0 ? setSlot : undefined}
              maxSlot={maxSlot}
            />
          </View>
          <Text style={ui.small} accessibilityLiveRegion="polite">
            {next
              ? next[1] +
                " in " +
                (next[0] - n) +
                " more Classic " +
                (next[0] - n === 1 ? "flower" : "flowers")
              : "Sky palace complete"}
          </Text>
          <View style={s.row}>
            {["Scene", "Arrange", "Companion"].map((tab) => (
              <Btn
                key={tab}
                style={{ paddingHorizontal: 12 }}
                title={tab}
                active={edit === tab}
                action={() => open(edit === tab ? "" : tab)}
              />
            ))}
          </View>
          <Btn
            title={setName ? "✦ " + setName + " · Trophy garden" : "Trophy garden"}
            icon="star"
            active
            action={() => inspect("all")}
          />
          {room && (
            <TrophyRoom {...{save,set,start,reduced}} initial={room==="all"?undefined:room} close={()=>inspect(undefined)}/>
          )}
          <GardenStories save={save} name={user?.name} />
      {edit !== "" && (
        <View
          style={{
            width: "100%",
            backgroundColor: "#fffdf5",
            borderRadius: 20,
            borderWidth: 1.6,
            borderColor: "#7c4f2a42",
            padding: 10,
            gap: 8,
            alignItems: "center",
            boxShadow: "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
          }}
        >
          {edit === "Scene" && (
            <>
              <View style={{ width: "100%", gap: 5 }}>
                <View
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                  }}
                >
                  <Text style={[ui.over, { textAlign: "left", fontSize: 10 }]}>
                    Season
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Follow the calendar"
                    accessibilityState={{
                      selected: save.world?.season === undefined,
                    }}
                    onPress={() => change({ season: undefined })}
                    style={({ pressed }) => ({
                      paddingHorizontal: 8,
                      paddingVertical: 2.5,
                      borderRadius: 99,
                      backgroundColor:
                        save.world?.season === undefined
                          ? "#125542"
                          : "#efe7cb",
                      borderWidth: 1,
                      borderColor:
                        save.world?.season === undefined
                          ? "#0c382c"
                          : "#7c4f2a44",
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 10.5,
                        fontWeight: "700",
                        color:
                          save.world?.season === undefined
                            ? "#fff7d6"
                            : "#4a5e4f",
                      }}
                    >
                      Follow the calendar
                    </Text>
                  </Pressable>
                </View>

                <HorizontalStrip
                  prevLabel="Previous seasons"
                  nextLabel="More seasons"
                >
                  {worlds.map(([label, , , color], i) => {
                    const selected = season === i;
                    return (
                      <Pressable
                        key={label}
                        accessibilityRole="button"
                        accessibilityLabel={label}
                        accessibilityState={{ selected }}
                        onPress={() => change({ season: i })}
                        style={({ pressed }) => ({
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 6,
                          paddingHorizontal: 10,
                          height: 32,
                          borderRadius: 12,
                          backgroundColor: selected ? "#125542" : "#f5f1e1",
                          borderWidth: 1.2,
                          borderColor: selected ? "#0c382c" : "#7c4f2a33",
                          opacity: pressed ? 0.78 : 1,
                        })}
                      >
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 5,
                            backgroundColor: color,
                            borderWidth: 1,
                            borderColor: selected ? "#ffffff88" : "#00000022",
                          }}
                        />
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: t.body,
                            fontSize: 12,
                            fontWeight: "700",
                            color: selected ? "#fff7d6" : t.ink,
                          }}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HorizontalStrip>
              </View>

              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "#eef6e8",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#25573626",
                  paddingHorizontal: 9,
                  paddingVertical: 6,
                  gap: 8,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: t.body,
                    fontSize: 11.5,
                    color: "#2b5441",
                    flex: 1,
                  }}
                >
                  {seasonalVisitors[season]} · {name(seasonalFlowers[season])}
                </Text>
                {save.world?.stages?.includes("season-" + season) ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      change({
                        slots: arrange(
                          planting(save),
                          0,
                          seasonalFlowers[season],
                        ),
                      })
                    }
                    style={({ pressed }) => ({
                      backgroundColor: "#125542",
                      borderRadius: 99,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 11,
                        fontWeight: "700",
                        color: "#fff7d6",
                      }}
                    >
                      Plant
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={"Unlock " + motif.toLowerCase()}
                    onPress={() => go("season")}
                    style={({ pressed }) => ({
                      backgroundColor: "#d5efc8",
                      borderRadius: 99,
                      borderWidth: 1,
                      borderColor: "#25573644",
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 11,
                        fontWeight: "700",
                        color: "#125542",
                      }}
                    >
                      Unlock {motif.toLowerCase()} ›
                    </Text>
                  </Pressable>
                )}
                {save.world?.rewards?.includes("mastery") && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Amber dusk"
                    onPress={() => change({ dusk: !save.world?.dusk })}
                    style={({ pressed }) => ({
                      backgroundColor: save.world?.dusk ? "#125542" : "#efe7cb",
                      borderRadius: 99,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: t.body,
                        fontSize: 11,
                        fontWeight: "700",
                        color: save.world?.dusk ? "#fff7d6" : t.ink,
                      }}
                    >
                      Dusk
                    </Text>
                  </Pressable>
                )}
              </View>

              <View style={{ width: "100%", gap: 4 }}>
                <Text style={[ui.over, { textAlign: "left", fontSize: 10 }]}>
                  Weather
                </Text>
                <View style={{ width: "100%", flexDirection: "row", gap: 5 }}>
                  {weather.map((label, i) => {
                    const selected = sky === i;
                    return (
                      <Pressable
                        key={label}
                        accessibilityRole="button"
                        accessibilityLabel={label}
                        accessibilityState={{ selected }}
                        onPress={() => change({ weather: i })}
                        style={({ pressed }) => ({
                          flex: 1,
                          height: 31,
                          borderRadius: 10,
                          alignItems: "center",
                          justifyContent: "center",
                          paddingHorizontal: 3,
                          backgroundColor: selected ? "#125542" : "#f5f1e1",
                          borderWidth: 1.2,
                          borderColor: selected ? "#0c382c" : "#7c4f2a33",
                          opacity: pressed ? 0.78 : 1,
                        })}
                      >
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          style={{
                            fontFamily: t.body,
                            fontSize: 11.5,
                            fontWeight: "700",
                            color: selected ? "#fff7d6" : t.ink,
                          }}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={{ width: "100%", gap: 4 }}>
                <Text style={[ui.over, { textAlign: "left", fontSize: 10 }]}>
                  Decorations
                </Text>
                <View style={{ width: "100%", flexDirection: "row", gap: 5 }}>
                  {ornaments.map(([min, label], i) => {
                    const locked = n < min;
                    const selected = !!decor[i];
                    return (
                      <Pressable
                        key={label}
                        accessibilityRole="button"
                        accessibilityLabel={
                          locked ? label + " at " + min : label
                        }
                        disabled={locked}
                        accessibilityState={{ selected, disabled: locked }}
                        onPress={() => {
                          const list = save.world?.decor ?? [];
                          change({
                            decor: selected
                              ? list.filter((v) => v !== i)
                              : [...list, i],
                          });
                        }}
                        style={({ pressed }) => ({
                          flex: 1,
                          height: 31,
                          borderRadius: 10,
                          alignItems: "center",
                          justifyContent: "center",
                          paddingHorizontal: 3,
                          backgroundColor: selected ? "#125542" : "#f5f1e1",
                          borderWidth: 1.2,
                          borderColor: selected ? "#0c382c" : "#7c4f2a33",
                          opacity: locked ? 0.45 : pressed ? 0.78 : 1,
                        })}
                      >
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          style={{
                            fontFamily: t.body,
                            fontSize: 11,
                            fontWeight: "700",
                            color: selected ? "#fff7d6" : t.ink,
                          }}
                        >
                          {locked ? `${min}` : label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {unlockedProps.length > 0 && (
                <View style={{ width: "100%", gap: 4 }}>
                  <Text style={[ui.over, { textAlign: "left", fontSize: 10 }]}>
                    Market Props
                  </Text>
                  <HorizontalStrip
                    prevLabel="Previous props"
                    nextLabel="More props"
                  >
                    {unlockedProps.map((item) => {
                      const displayed = !!save.world?.props?.includes(
                        item.targetId,
                      );
                      return (
                        <Pressable
                          key={item.id}
                          accessibilityRole="button"
                          accessibilityLabel={item.title}
                          accessibilityState={{ selected: displayed }}
                          onPress={() => {
                            const list = save.world?.props ?? [];
                            change({
                              props: displayed
                                ? list.filter((p) => p !== item.targetId)
                                : [...list, item.targetId],
                            });
                          }}
                          style={({ pressed }) => ({
                            height: 31,
                            borderRadius: 10,
                            alignItems: "center",
                            justifyContent: "center",
                            paddingHorizontal: 10,
                            backgroundColor: displayed ? "#125542" : "#f5f1e1",
                            borderWidth: 1.2,
                            borderColor: displayed ? "#0c382c" : "#7c4f2a33",
                            opacity: pressed ? 0.78 : 1,
                          })}
                        >
                          <Text
                            numberOfLines={1}
                            style={{
                              fontFamily: t.body,
                              fontSize: 11.5,
                              fontWeight: "700",
                              color: displayed ? "#fff7d6" : t.ink,
                            }}
                          >
                            {item.title}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </HorizontalStrip>
                </View>
              )}
            </>
          )}
          {edit === "Arrange" && (
            <Arrange {...{ save, change, slot, select: setSlot }} />
          )}
          {edit === "Companion" && (
            <CompanionEditor
              {...{ save, change }}
              toggle={() => set((prev) => ({ ...prev, pip: !prev.pip }))}
            />
          )}
          <Btn
            title="Done"
            active
            style={{ width: "100%", minHeight: 36 }}
            action={() => open("")}
          />
        </View>
      )}
      {!n && (
        <Btn
          title="Plant your first flower"
          icon="garden"
          active
          action={() => go("classic")}
        />
      )}
      {n > 0 && save.pip && hidden !== undefined && (
        <Btn
          title={pet + " found a hidden bloom!"}
          icon="garden"
          action={() => {
            set((v) => plantPrize(v, hidden));
            showDiscovery(nextDiscovery(plantPrize(save, hidden)));
          }}
        />
      )}
      {hidden === undefined && save.pip && n > 0 && (
        <Text style={ui.small}>
          {pet} unearthed {name(0xb0000 + tier * 33)} · {evolution[tier][1]}
        </Text>
      )}
        </>
      )}
      {section === "spaces" && (
        <>
          {!!friends.length && (
            <GuardianShelf
              key={friends.length}
              friends={friends}
              current={selectedGuardian(save)?.level}
              display={(level) =>
                change({ decor: displayGuardian(save.world?.decor, level) })
              }
              plant={(seed) => change({ slots: arrange(planting(save), 0, seed) })}
            />
          )}
          {save.world && <GardenMusic world={save.world} />}
          <View style={{ width: "100%", gap: 9 }}>
            <Tile
              title="Visit Social"
              note="Browse everyone’s gardens, search players & play together"
              icon="share"
              color="#dff3e2"
              action={() => go("social")}
            />
            <Tile
              title="Garden Market"
              note={`${formatCoins(coinBalance(save))} Bloom Coins · Unlock companions, themes & props`}
              art={<CoinIcon size={28} />}
              color="#fff0b8"
              action={() => go("market")}
            />
            <Tile
              title="Field guide"
              note={
                claimed
                  ? "Quests, rare flowers and your visiting bee"
                  : "Complete a quest to attract a bee"
              }
              icon="star"
              action={() => go("botany")}
              color={t.gold}
            />
            {n > 0 && (
              <Tile
                title="Treasures"
                note={
                  n >= 2
                    ? "Cross flowers and play melodies"
                    : "Listen to your first flower"
                }
                icon="garden"
                action={() => go("treasures")}
              />
            )}
            <Tile
              title="Bloom Symphony"
              note="Create your garden soundtrack"
              icon="sound"
              color={t.lagoon}
              action={() => go("symphony")}
            />
            <Tile
              title="My collection"
              note="View flowers and share postcards"
              action={() => go("collection")}
            />
            <Tile
              title="Garden visitors"
              note={
                guardians
                  ? guardians + " guardian gardens · Collect visitors and relics"
                  : "Win three guardian trials for a visitor and relic"
              }
              icon="cup"
              color={t.lilac}
              action={() => go("adventure")}
            />
          </View>
        </>
      )}
    </>
  );
}

function GuardianShelf({
  friends,
  current,
  display,
  plant,
}: {
  current?: number;
  display: (level: number) => void;
  friends: ReturnType<typeof guardianRewards>;
  plant: (seed: number) => void;
}) {
  const [page, turn] = useState(
    Math.max(
      0,
      friends.findIndex((f) => f.level === current),
    ),
  );
  const { seed, title, level } = friends[page];
  const [visitor, relic] = guardianPairs[pairIndex(level)];
  return (
    <>
      <Text style={ui.over}>Guardian gifts · Level {level}</Text>
      <View
        style={[
          s.panel,
          {
            backgroundColor: "#fffdf5",
            borderRadius: 22,
            borderWidth: 1.6,
            borderColor: "#7c4f2a42",
            boxShadow: "0 4px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
            padding: 14,
            gap: 8,
            width: "100%",
          },
        ]}
      >
        <Text style={ui.title}>{title}</Text>
        <View style={s.row}>
          <Resident size={62} level={level} />
          <Relic level={level} seed={seed} size={68} />
          <Flower seed={seed} size={58} layer />
        </View>
        <Text style={ui.small}>
          {visitor === "crown" ? "Royal butterfly" : companionFor(visitor).name}{" "}
          · {relic}
        </Text>
        <Btn
          title={
            level === current
              ? "Visiting now"
              : "Invite visitor and display relic"
          }
          active={level === current}
          disabled={level === current}
          action={() => display(level)}
        />
      </View>
      <Btn title={"Plant " + title + "’s flower"} action={() => plant(seed)} />
      {friends.length > 1 && (
        <Pager page={page} pages={friends.length} turn={turn} />
      )}
    </>
  );
}
