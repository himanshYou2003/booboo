import { useSeedDay } from "../../hooks/useSeedDay";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Heading, Tile, ui } from "../../components/layout";
import { Btn, s } from "../../components/controls";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { useScreenTab } from "../../navigation/tabState";
import { plantPrize } from "../botany/weeklyGoals";
import { Flower, Icon, name } from "../../components/art";
import { t } from "../../components/theme";
import type { ScreenProps } from "../../hooks/useGame";
import {
  type Gallery,
  GardenVisits,
  TrophySharing,
} from "../trophies/VisitorTrophies";
import { initial } from "../../progress/game";
import { request } from "../../services/remote";
import { GardenScene } from "../living/LivingGarden";
import { planting } from "../living/landscape";

type Event = {
  start: number;
  flowers: number;
  goal: number;
  contributors: number;
  mine: number;
};
type Daily = {
  waiting?: boolean;
  minimum?: number;
  players: number;
  average: number | null;
  varieties: number;
  examples: number[];
};
type CommunityTab = "forest" | "visits" | "social";

const format = (n: number) => n.toLocaleString("en-US");

const stageTitles = [
  "Bring back the butterflies",
  "Fill the pond",
  "Build the bridge",
  "Grow the forest",
  "Forest restored!",
] as const;

function Retry({ reload }: { reload: () => void }) {
  return <Btn title="Offline · Try again" action={reload} />;
}

export function DailyCommunity({
  save,
  journal,
}: Pick<ScreenProps, "save" | "journal">) {
  const day = useSeedDay();
  const best = save.records["daily/" + day]?.best;
  const { data, isError, refetch } = useQuery({
    queryKey: ["community", "daily", day, journal.revision],
    queryFn: () => request<Daily>("community/daily?day=" + day, "GET"),
    enabled: day >= 0 && !!best,
    networkMode: "always",
    refetchInterval: 60000,
  });
  if (!best || day < 0) return null;
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={ui.over}>Today’s garden</Text>
        <View style={styles.statusChip}>
          <Text style={styles.statusChipText}>Best {best}</Text>
        </View>
      </View>
      {data ? (
        data.waiting || data.players < 3 ? (
          <Text style={ui.small}>
            Comparisons open after {data.minimum ?? 3} verified players finish
            today’s puzzle.
          </Text>
        ) : data.players ? (
          <>
            <View style={s.row}>
              {data.examples.map((seed) => (
                <Flower key={seed} seed={seed} size={34} />
              ))}
            </View>
            <Text style={s.text}>
              Your best {best} · Average {data.average?.toFixed(1)} moves
            </Text>
            <Text style={ui.small}>
              {format(data.players)} players · {data.varieties} flower{" "}
              {data.varieties === 1 ? "variety" : "varieties"} from verified
              personal bests
            </Text>
          </>
        ) : (
          <Text style={ui.small}>No verified Daily Seed finishes yet.</Text>
        )
      ) : (
        !isError && <Text style={ui.small}>Counting blooms…</Text>
      )}
      {isError && <Retry reload={refetch} />}
    </View>
  );
}

function Visits({ user, save, set, backup, go, start, reduced }: ScreenProps) {
  const [after, page] = useState("");
  const [input, type] = useState("");
  const [searchName, search] = useState("");
  const [selected, visit] = useState("");
  const open = save.world?.publicGarden === true;
  const query = searchName
    ? "?name=" + encodeURIComponent(searchName)
    : after
      ? "?after=" + encodeURIComponent(after)
      : "";
  const { data, isError, refetch } = useQuery({
    queryKey: ["community", "gardens", after, searchName, backup.synced, open],
    queryFn: () => request<Gallery>("community/gardens" + query, "GET"),
    staleTime: 0,
    gcTime: 0,
    networkMode: "always",
    refetchInterval: 30000,
  });
  const visiting = data?.gardens.some((item) => item.name === selected);
  function find(value: string, cursor = "") {
    search(value.trim());
    page(cursor);
    visit("");
  }
  return (
    <View style={styles.section}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={ui.over}>Host your garden</Text>
          {user && (
            <View
              style={[
                styles.statusChip,
                open ? styles.chipOpen : styles.chipPrivate,
              ]}
            >
              <Text
                style={[
                  styles.statusChipText,
                  open ? styles.chipOpenText : styles.chipPrivateText,
                ]}
              >
                {open ? "Public" : "Private"}
              </Text>
            </View>
          )}
        </View>
        {user ? (
          <>
            <Text style={[ui.small, { textAlign: "left" }]}>
              Visitors can see {user.name}, your planted count, displayed
              flowers, season, weather, decorations and garden props.
            </Text>
            <Btn
              active={!open}
              title={
                open ? "Make my garden private" : "Open my garden to visitors"
              }
              action={() =>
                set((prev) => ({
                  ...prev,
                  world: {
                    ...prev.world,
                    publicGarden: !open,
                    ...(!open ? { slots: planting(prev), shareTrophies: false } : { shareTrophies: false }),
                  },
                }))
              }
            />
            {open && <TrophySharing save={save} set={set} />}
            {!backup.synced && (
              <Text style={ui.small}>
                Visibility changes take effect after sync. {backup.status}
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={[ui.small, { textAlign: "left" }]}>
              Sign in to share your garden with other players and explore
              friends’ meadows.
            </Text>
            <Btn
              active
              title="Sign in to host visitors"
              action={() => go("signin")}
            />
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={[ui.over, { textAlign: "left" }]}>Find a garden</Text>
        <View style={ui.line}>
          <TextInput
            accessibilityLabel="Public garden name"
            style={[ui.input, { flex: 1 }]}
            placeholder="Exact garden name"
            placeholderTextColor={t.muted}
            autoCorrect={false}
            value={input}
            maxLength={50}
            onChangeText={type}
            onSubmitEditing={() => find(input)}
          />
          <Btn active title="Find" action={() => find(input)} />
        </View>
      </View>

      {isError ? (
        <>
          <Retry reload={refetch} />
          <GardenVisits gardens={[]} selected="" player={{ save, set, start, reduced }} visit={visit} allowExample />
        </>
      ) : !data ? (
        <View style={styles.card}>
          <Text style={ui.small}>Looking for gardens…</Text>
        </View>
      ) : (
        <View style={{ width: "100%", gap: 10 }}>
          {data.gardens.length === 0 && (
            <View style={styles.card}>
              <Text style={ui.small}>
                {searchName
                  ? "No open garden with this name."
                  : "No gardens open on this page yet."}
              </Text>
            </View>
          )}
          <GardenVisits
            gardens={data.gardens}
            selected={selected}
            player={{ save, set, start, reduced }}
            visit={visit}
            allowExample={!searchName && !after}
          />
          {!visiting && (after || searchName || data.more) && (
            <View style={s.row}>
              {after || searchName ? (
                <Btn
                  title="All gardens"
                  action={() => {
                    type("");
                    find("");
                  }}
                />
              ) : null}
              {data.more && (
                <Btn
                  active
                  title="Next gardens"
                  action={() =>
                    find("", data.gardens[data.gardens.length - 1].name)
                  }
                />
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export function Community(props: ScreenProps) {
  const { go, user, journal } = props;
  const { width } = useWindowDimensions();
  const [tab, setTab] = useScreenTab<CommunityTab>("community", "forest");
  const { data, isError, refetch } = useQuery({
    queryKey: ["community", "event", user?.name, journal.revision],
    queryFn: () => request<Event>("community", "GET", user?.token),
    networkMode: "always",
    refetchInterval: 30000,
  });
  const ratio = data ? Math.min(1, data.flowers / data.goal) : 0;
  const stage = Math.floor(ratio * 4);
  const week = Math.floor((data?.start ?? 0) / 604800000) % 64;
  const reward =
    0xd0000 + (week >> 3) * 32 + (week % 8) + ((week + 3) % 8) * 4096;
  const unlocked = props.save.world?.treasures?.includes(reward);

  return (
    <>
      <Heading title="Community" label="Grow together" />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Visit Social. Explore everyone's gardens, search players and play together"
        onPress={() => go("social")}
        style={({ pressed }) => ({
          width: "100%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          backgroundColor: "#ffce49",
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#603e22",
          paddingHorizontal: 14,
          paddingVertical: 11,
          boxShadow: pressed
            ? "0 1px 0 #603e22"
            : "0 4px 0 #603e22, inset 0 2px 0 #fff3b0",
          transform: [{ translateY: pressed ? 2 : 0 }],
        })}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "#114f3d",
              borderWidth: 1.5,
              borderColor: "#603e22",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon icon="garden" size={18} color="#ffe58f" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                s.heading,
                {
                  fontFamily: "BloomDisplay",
                  fontSize: 18,
                  color: "#4a290b",
                  textAlign: "left",
                },
              ]}
            >
              Visit Social
            </Text>
            <Text
              numberOfLines={1}
              style={[
                ui.small,
                { color: "#663c12", textAlign: "left", fontSize: 12 },
              ]}
            >
              Browse all gardens, search players & invites
            </Text>
          </View>
        </View>
        <Icon icon="next" size={16} color="#4a290b" />
      </Pressable>

      <SegmentedTabs
        active={tab}
        onSelect={setTab}
        items={[
          { key: "forest", label: "Forest", icon: "garden" },
          { key: "visits", label: "Visits", icon: "user" },
          { key: "social", label: "Social", icon: "cup" },
        ]}
      />

      {tab === "forest" && (
        <View style={styles.section}>
          <View style={styles.forestPlaque}>
            <View style={styles.forestInner}>
              <View style={styles.cardHeader}>
                <View style={styles.forestTag}>
                  <Icon icon="star" size={11} color="#ffe58f" />
                  <Text style={styles.forestTagText}>WEEKLY FOREST</Text>
                </View>
                <Text style={styles.forestStage}>
                  {data ? `Stage ${Math.min(4, stage + 1)}/4` : "Mondays UTC"}
                </Text>
              </View>

              {data ? (
                <>
                  <View style={styles.sceneFrame}>
                    <GardenScene
                      width={Math.min(width - 84, 332)}
                      save={{
                        ...initial,
                        order: Array.from(
                          { length: [0, 5, 10, 25, 500][stage] },
                          (_, i) => i,
                        ),
                        world: {
                          season: Math.floor(data.start / 604800000) % 8,
                          weather: [3, 1, 1, 0, 0][stage],
                          stages:
                            stage === 4
                              ? ["season-" + (week % 8), "guardian-25"]
                              : [],
                          rewards: stage >= 3 ? ["combo"] : [],
                          slots: [12, 52, 97, 145, reward].slice(
                            0,
                            ratio ? stage + 1 : 0,
                          ),
                        },
                      }}
                    />
                  </View>

                  <Text style={styles.forestHeadline}>
                    {stageTitles[stage]}
                  </Text>

                  <View
                    accessible
                    accessibilityRole="progressbar"
                    accessibilityLabel="Forest restored"
                    accessibilityValue={{
                      min: 0,
                      max: 100,
                      now: Math.floor(ratio * 100),
                    }}
                    style={styles.progressTrack}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.max(ratio > 0 ? 3 : 0, ratio * 100)}%` },
                      ]}
                    />
                  </View>

                  <View style={styles.forestStatsRow}>
                    <View style={styles.forestStatCell}>
                      <Text style={styles.forestStatVal}>
                        {format(data.flowers)} / {format(data.goal)}
                      </Text>
                      <Text style={styles.forestStatLbl}>Flowers</Text>
                    </View>
                    <View style={styles.forestStatDivider} />
                    <View style={styles.forestStatCell}>
                      <Text style={styles.forestStatVal}>
                        {format(data.contributors)}
                      </Text>
                      <Text style={styles.forestStatLbl}>
                        {user ? `Gardens · You ${format(data.mine)}` : "Gardens"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.giftStrip}>
                    <Flower seed={reward} size={42} layer />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.giftOver}>FOREST GIFT</Text>
                      <Text style={styles.giftName}>{name(reward)}</Text>
                      <Text style={styles.giftNote}>
                        {stage === 4 && data.mine > 0
                          ? "Ready to claim for your garden!"
                          : "Contribute once & restore the forest to unlock."}
                      </Text>
                    </View>
                  </View>

                  <View style={[s.row, { width: "100%" }]}>
                    {stage === 4 && data.mine > 0 && (
                      <Btn
                        active
                        title={
                          unlocked ? "Replant forest gift" : "Claim forest gift"
                        }
                        action={() => props.set((v) => plantPrize(v, reward))}
                      />
                    )}
                    <Btn
                      title={user ? "Plant a flower" : "Sign in to contribute"}
                      style={{ backgroundColor: "#ffdf78", borderColor: "#7a4e17" }}
                      action={() => go(user ? "classic" : "signin")}
                    />
                  </View>
                </>
              ) : (
                !isError && (
                  <Text style={[ui.small, { color: "#d2f7de" }]}>
                    Gathering flowers…
                  </Text>
                )
              )}
              {isError && <Retry reload={refetch} />}
            </View>
          </View>

          <DailyCommunity {...props} />
        </View>
      )}

      {tab === "visits" && <Visits {...props} />}

      {tab === "social" && (
        <View style={styles.section}>
          <Tile
            title="Bloom Together"
            note="Send a flower challenge to a friend"
            icon="share"
            color="#e7f4e4"
            action={() => go("together")}
          />
          <Tile
            title="Top 50"
            note="Live Classic rankings & weekly standings"
            icon="cup"
            color="#fff0b8"
            action={() => go("ranking")}
          />
          <Tile
            title="Daily Seed"
            note="Play today’s seed & compare your bloom"
            icon="calendar"
            color="#fde7ec"
            action={() => go("daily")}
          />
          <DailyCommunity {...props} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    gap: 11,
  },
  card: {
    width: "100%",
    backgroundColor: "#fffdf5",
    padding: 14,
    borderRadius: 22,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    boxShadow: "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
    gap: 9,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  statusChip: {
    backgroundColor: "#e4f4e6",
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusChipText: {
    fontFamily: t.body,
    fontSize: 11,
    fontWeight: "700",
    color: "#125542",
  },
  chipOpen: {
    backgroundColor: "#dff5e3",
    borderWidth: 1,
    borderColor: "#2a7d5244",
  },
  chipOpenText: {
    color: "#125542",
  },
  chipPrivate: {
    backgroundColor: "#f3ebd4",
    borderWidth: 1,
    borderColor: "#8c6b3533",
  },
  chipPrivateText: {
    color: "#6b5026",
  },
  sceneFrame: {
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: "#fff8e1",
    overflow: "hidden",
    boxShadow: "0 4px 10px #06211944",
  },
  forestPlaque: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 2.2,
    borderColor: "#543115",
    backgroundColor: "#8c5627",
    padding: 4,
    boxShadow: "0 5px 0 #4a2a12, 0 9px 14px #0b332830",
  },
  forestInner: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: "#ffe19a55",
    backgroundColor: "#114f3d",
    padding: 14,
    gap: 10,
    alignItems: "center",
  },
  forestTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#082d23",
    borderRadius: 99,
    borderWidth: 1,
    borderColor: "#ffe19a55",
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  forestTagText: {
    fontFamily: t.body,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.1,
    color: "#ffe58f",
  },
  forestStage: {
    fontFamily: t.body,
    fontSize: 12,
    fontWeight: "700",
    color: "#bce8d1",
  },
  forestHeadline: {
    fontFamily: "BloomDisplay",
    fontSize: 20,
    color: "#fffdf6",
    textAlign: "center",
  },
  progressTrack: {
    width: "100%",
    height: 10,
    borderRadius: 99,
    backgroundColor: "#06231b",
    borderWidth: 1,
    borderColor: "#ffe19a44",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 99,
    backgroundColor: "#ffd24c",
  },
  forestStatsRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#082e2488",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ffe19a33",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  forestStatCell: {
    flex: 1,
    alignItems: "center",
    gap: 1,
  },
  forestStatDivider: {
    width: 1,
    height: 26,
    backgroundColor: "#ffe19a33",
  },
  forestStatVal: {
    fontFamily: "BloomDisplay",
    fontSize: 16,
    color: "#ffe58f",
    fontVariant: ["tabular-nums"],
  },
  forestStatLbl: {
    fontFamily: t.body,
    fontSize: 11,
    color: "#bce8d1",
  },
  giftStrip: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#0a382c",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ffe19a3a",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  giftOver: {
    fontFamily: t.body,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#ffe58f",
  },
  giftName: {
    fontFamily: t.body,
    fontSize: 14,
    fontWeight: "700",
    color: "#fffdf6",
  },
  giftNote: {
    fontFamily: t.body,
    fontSize: 11.5,
    color: "#bce8d1",
  },
});
