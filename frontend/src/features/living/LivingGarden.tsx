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
import { Pager } from "../../components/Pager";
import { t } from "../../components/theme";
import { guardianRewards } from "../adventure/catalog";
import { seasonalFlowers, seasonalVisitors } from "../../content/season";
import { plantPrize } from "../botany/weeklyGoals";
import { usePlayer } from "../symphony/Symphony";
import { GardenScene } from "./GardenScene";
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
function Arrange({ save, change }: Editor) {
  const [slot, select] = useState(0);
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
    <>
      <Text style={ui.small}>
        Choose a spot, then tap a flower to plant or swap.
      </Text>
      <View style={s.row}>
        {["Centre", "Left", "Right", "Far left", "Far right"].map(
          (label, i) => (
            <Btn
              key={label}
              title={label}
              active={slot === i}
              disabled={i > slots.length || i >= seeds.length}
              action={() => select(i)}
            />
          ),
        )}
      </View>
      <View style={s.row}>
        {seeds.slice(page * 10, page * 10 + 10).map((seed, i) => (
          <Pressable
            key={seed}
            accessibilityRole="button"
            accessibilityLabel={
              "Plant " + name(seed) + ", flower " + (page * 10 + i + 1)
            }
            accessibilityState={{ selected: slots[slot] === seed }}
            onPress={() => change({ slots: arrange(slots, slot, seed) })}
            style={({ pressed }) => ({
              padding: 4,
              borderRadius: 30,
              opacity: pressed ? 0.6 : 1,
              backgroundColor: slots[slot] === seed ? t.gold : t.paper,
            })}
          >
            <GardenFlower size={44} seed={seed} />
          </Pressable>
        ))}
      </View>
      {pages > 1 && <Pager page={page} pages={pages} turn={turn} />}
      <Text accessibilityLiveRegion="polite" style={ui.small}>
        {slots[slot] === undefined ? "Empty spot" : name(slots[slot])}
      </Text>
      <Btn
        title="Use newest Classic flowers"
        icon="restart"
        action={() => {
          select(0);
          change({ slots: [] });
        }}
      />
    </>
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
  return (
    <>
      <Text style={s.text}>
        {active} · {evolution[tier][1]}
      </Text>
      {next && (
        <Text style={ui.small}>
          {next[1]} at {next[0]} Classic flowers
        </Text>
      )}
      <Btn
        title={save.pip ? "Hide companion" : "Show companion"}
        action={toggle}
      />
      <View style={ui.line}>
        <TextInput
          value={nickname}
          onChangeText={edit}
          maxLength={20}
          accessibilityLabel="Companion nickname"
          placeholder="Companion nickname"
          placeholderTextColor={t.muted}
          style={[ui.input, { flex: 1 }]}
        />
        <Btn
          active
          title="Save"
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
        <Text style={ui.small}>Enter a name using letters and spaces.</Text>
      )}
      <View style={s.row}>
        {accessories.map(([min, title], i) =>
          n >= min ? (
            <Btn
              key={title}
              active={accessory === i}
              title={title}
              action={() => change({ accessory: i })}
            />
          ) : null,
        )}
      </View>
      {accessories.find(([min]) => min > n) && (
        <Text style={ui.small}>
          Next accessory at {accessories.find(([min]) => min > n)?.[0]} plants
        </Text>
      )}
    </>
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

export function LivingGarden({ save, set, go, reduced }: ScreenProps) {
  const [edit, open] = useState("");
  const { width } = useWindowDimensions();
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
  const change = (patch: World) =>
    set((prev) => ({ ...prev, world: { ...prev.world, ...patch } }));
  return (
    <>
      <Heading title={title} label={`My garden · ${n} planted`} />
      <GardenScene save={save} width={w} reduced={reduced} hidden={hidden} />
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
            style={{ paddingHorizontal: 10 }}
            title={tab}
            active={edit === tab}
            action={() => open(edit === tab ? "" : tab)}
          />
        ))}
      </View>
      {edit === "Scene" && (
        <>
          <Text style={ui.over}>Season</Text>
          <Btn
            title="Follow the calendar"
            active={save.world?.season === undefined}
            action={() => change({ season: undefined })}
          />
          <Text style={ui.small}>
            Finish both stages to welcome {seasonalVisitors[season]} and collect{" "}
            {name(seasonalFlowers[season])}.
          </Text>
          <View style={s.row}>
            {worlds.map(([label, , , color], i) => (
              <Btn
                key={label}
                title={label}
                active={season === i}
                action={() => change({ season: i })}
              >
                <View
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: color,
                  }}
                />
              </Btn>
            ))}
          </View>
          {save.world?.stages?.includes("season-" + season) ? (
            <Text style={ui.small}>{motif} unlocked</Text>
          ) : (
            <Btn
              title={"Unlock " + motif.toLowerCase()}
              action={() => go("season")}
              icon="next"
            />
          )}
          {save.world?.stages?.includes("season-" + season) && (
            <Btn
              title={"Plant " + name(seasonalFlowers[season])}
              action={() =>
                change({
                  slots: arrange(planting(save), 0, seasonalFlowers[season]),
                })
              }
            />
          )}
          {save.world?.rewards?.includes("mastery") && (
            <Btn
              title="Amber dusk"
              active={save.world.dusk}
              action={() => change({ dusk: !save.world?.dusk })}
            />
          )}
          <Text style={ui.over}>Weather</Text>
          <View style={s.row}>
            {weather.map((label, i) => (
              <Btn
                key={label}
                title={label}
                active={sky === i}
                action={() => change({ weather: i })}
              />
            ))}
          </View>
          <Text style={ui.over}>Decorations</Text>
          <View style={s.row}>
            {ornaments.map(([min, label], i) => (
              <Btn
                key={label}
                disabled={n < min}
                title={n < min ? label + " at " + min : label}
                active={decor[i]}
                action={() => {
                  const list = save.world?.decor ?? [];
                  change({
                    decor: decor[i]
                      ? list.filter((v) => v !== i)
                      : [...list, i],
                  });
                }}
              />
            ))}
          </View>
        </>
      )}
      {edit === "Arrange" && <Arrange {...{ save, change }} />}
      {edit === "Companion" && (
        <CompanionEditor
          {...{ save, change }}
          toggle={() => set((prev) => ({ ...prev, pip: !prev.pip }))}
        />
      )}
      {edit !== "" && <Btn title="Done" active action={() => open("")} />}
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
      <View style={{ width: "100%" }}>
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
            backgroundColor: t.paper,
            borderRadius: 22,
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
