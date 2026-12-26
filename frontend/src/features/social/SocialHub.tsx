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
import { Icon } from "../../components/art";
import { Btn, s } from "../../components/controls";
import { Tile, ui } from "../../components/layout";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { t } from "../../components/theme";
import {
  type Gallery,
  GardenVisits,
  TrophySharing,
  PublicPreview,
} from "../trophies/VisitorTrophies";
import type { ScreenProps } from "../../hooks/useGame";
import { useScreenTab } from "../../navigation/tabState";
import { request } from "../../services/remote";
import { planting } from "../living/landscape";

type SocialTab = "gardens" | "play" | "mine";

export function SocialHub({ user, save, set, backup, go, start, reduced }: ScreenProps) {
  const { width } = useWindowDimensions();
  const [tab, setTab] = useScreenTab<SocialTab>("social", "gardens");
  const [after, setAfter] = useState("");
  const [input, setInput] = useState("");
  const [queryText, setQueryText] = useState("");
  const [selected, setSelected] = useState("");

  const isPublic = save.world?.publicGarden === true;

  const qs = (() => {
    const params = new URLSearchParams();
    if (queryText) params.set("q", queryText);
    if (after) params.set("after", after);
    const str = params.toString();
    return str ? "?" + str : "";
  })();

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["social", "gardens", after, queryText, backup.synced, isPublic],
    queryFn: () => request<Gallery>("community/gardens" + qs, "GET"),
    staleTime: 0,
    gcTime: 0,
    networkMode: "always",
    refetchInterval: 30000,
  });

  const visiting = data?.gardens.some((g) => g.name === selected);

  function runSearch(value: string, cursor = "") {
    setQueryText(value.trim());
    setAfter(cursor);
    setSelected("");
  }

  function toggleVisibility() {
    set((prev) => ({
      ...prev,
      world: {
        ...prev.world,
        publicGarden: !isPublic,
        ...(!isPublic ? { slots: planting(prev), shareTrophies: false } : { shareTrophies: false }),
      },
    }));
  }

  return (
    <>
      {/* Master Social Banner */}
      <View style={styles.bannerFrame}>
        <View style={styles.bannerInner}>
          <View style={styles.bannerTop}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.bannerTitle}>Bloom Social</Text>
              <Text numberOfLines={1} style={styles.bannerSub}>
                Explore gardens, search players & play together
              </Text>
            </View>
            {user ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isPublic
                    ? "Garden is Public. Tap to manage"
                    : "Garden is Private. Tap to share"
                }
                onPress={() => setTab("mine")}
                style={({ pressed }) => [
                  styles.visBadge,
                  isPublic ? styles.visPublic : styles.visPrivate,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <Text
                  style={[
                    styles.visText,
                    { color: isPublic ? "#ffe58f" : "#bce8d1" },
                  ]}
                >
                  {isPublic ? "● Public" : "○ Private"}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => go("signin")}
                style={({ pressed }) => [
                  styles.signInPill,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.signInPillText}>Sign in</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <SegmentedTabs
        active={tab}
        onSelect={setTab}
        items={[
          { key: "gardens", label: "Gardens", icon: "garden" },
          { key: "play", label: "Play", icon: "share" },
          { key: "mine", label: "My Share", icon: "user" },
        ]}
      />

      {tab === "gardens" && (
        <View style={styles.section}>
          {/* Search by username */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={[ui.over, { textAlign: "left" }]}>
                Search players
              </Text>
              {queryText ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setInput("");
                    runSearch("");
                  }}
                >
                  <Text style={styles.clearLink}>Clear</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={ui.line}>
              <TextInput
                accessibilityLabel="Search garden by username"
                style={[ui.input, { flex: 1, minHeight: 44 }]}
                placeholder="Search by username…"
                placeholderTextColor={t.muted}
                autoCorrect={false}
                value={input}
                maxLength={50}
                onChangeText={setInput}
                onSubmitEditing={() => runSearch(input)}
              />
              <Btn
                active
                title="Search"
                style={{ minHeight: 44, paddingHorizontal: 14 }}
                action={() => runSearch(input)}
              />
            </View>
          </View>

          {isError ? (
            <View style={[styles.card, { alignItems: "center" }]}>
              <Text style={ui.small}>
                Couldn’t reach Bloom Social right now.
              </Text>
              <Btn
                title="Try again"
                icon="restart"
                action={() => void refetch()}
              />
              <GardenVisits gardens={[]} selected="" player={{ save, set, start, reduced }} visit={setSelected} allowExample />
            </View>
          ) : !data ? (
            <View style={[styles.card, { alignItems: "center" }]}>
              <Text style={ui.small}>
                {isFetching ? "Finding gardens…" : "Loading gardens…"}
              </Text>
            </View>
          ) : (
            <View style={{ width: "100%", gap: 10 }}>
              {data.gardens.length === 0 && (
                <View style={[styles.card, { alignItems: "center" }]}>
                  <Text style={ui.small}>
                    {queryText
                      ? `No public gardens matching “${queryText}”.`
                      : "No public gardens yet. Open yours in My Share!"}
                  </Text>
                </View>
              )}

              <GardenVisits
                gardens={data.gardens}
                selected={selected}
                player={{ save, set, start, reduced }}
                visit={setSelected}
                invite={() => go("together")}
                allowExample={!queryText && !after}
              />

              {!visiting && (after || queryText || data.more) && (
                <View style={s.row}>
                  {after ? (
                    <Btn
                      title="First page"
                      action={() => runSearch(queryText, "")}
                    />
                  ) : null}
                  {data.more && (
                    <Btn
                      active
                      title="Next gardens"
                      action={() =>
                        runSearch(
                          queryText,
                          data.gardens[data.gardens.length - 1].name,
                        )
                      }
                    />
                  )}
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {tab === "play" && (
        <View style={styles.section}>
          <Tile
            title="Invite a friend"
            note="Send a puzzle challenge & grow a shared bloom"
            icon="share"
            color="#e7f4e4"
            action={() => go("together")}
          />
          <Tile
            title="Top 50 Rankings"
            note="Compete on the global Classic leaderboard"
            icon="cup"
            color="#fff0b8"
            action={() => go("ranking")}
          />
          <Tile
            title="Daily Seed Compare"
            note="Play today’s seed and compare with everyone"
            icon="calendar"
            color="#fde7ec"
            action={() => go("daily")}
          />

          <View style={styles.soonCard}>
            <View style={styles.cardHeader}>
              <View style={styles.soonBadge}>
                <Icon icon="star" size={11} color="#ffe58f" />
                <Text style={styles.soonBadgeText}>COMING SOON</Text>
              </View>
              <Text style={styles.soonSub}>Multiplayer</Text>
            </View>
            <Text style={styles.soonTitle}>
              Live Duels & Friend Rooms
            </Text>
            <Text style={styles.soonCopy}>
              Real-time head-to-head puzzle matches, live invites, and co-op
              garden events will live right here in Bloom Social.
            </Text>
          </View>
        </View>
      )}

      {tab === "mine" && (
        <View style={styles.section}>
          <View style={[styles.card, { alignItems: "center", gap: 10 }]}>
            <View style={[styles.cardHeader, { width: "100%" }]}>
              <Text style={ui.over}>Your public garden</Text>
              {user && (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>
                    {isPublic ? "Visible to all" : "Private"}
                  </Text>
                </View>
              )}
            </View>

            <View pointerEvents="none" style={styles.sceneFrame}>
              <PublicPreview width={Math.min(width - 76, 336)} save={save} />
            </View>

            {user ? (
              <>
                <Text style={ui.small}>
                  {isPublic
                    ? `Players can find “${user.name}” in Bloom Social and tour your garden.`
                    : `Open your garden so other players can discover “${user.name}” in Bloom Social.`}
                </Text>
                <Btn
                  active={!isPublic}
                  title={
                    isPublic
                      ? "Make my garden private"
                      : "Open my garden to visitors"
                  }
                  action={toggleVisibility}
                />
                {isPublic && <TrophySharing save={save} set={set} />}
                {!backup.synced && (
                  <Text style={ui.small}>
                    Visibility changes take effect after sync. {backup.status}
                  </Text>
                )}
              </>
            ) : (
              <>
                <Text style={ui.small}>
                  Sign in to publish your garden in Bloom Social and invite
                  friends to play.
                </Text>
                <Btn
                  active
                  title="Sign in to share your garden"
                  action={() => go("signin")}
                />
              </>
            )}
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  bannerFrame: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#543115",
    backgroundColor: "#8c5627",
    padding: 3.5,
    boxShadow: "0 4px 0 #4a2a12, 0 8px 12px #0b332828",
  },
  bannerInner: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: "#ffe19a55",
    backgroundColor: "#114f3d",
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  bannerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  bannerTitle: {
    fontFamily: "BloomDisplay",
    fontSize: 23,
    color: "#fffdf6",
    textAlign: "left",
  },
  bannerSub: {
    fontFamily: t.body,
    fontSize: 11.5,
    color: "#bce8d1",
    textAlign: "left",
  },
  visBadge: {
    borderRadius: 99,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  visPublic: {
    backgroundColor: "#082d23",
    borderColor: "#ffe19a66",
  },
  visPrivate: {
    backgroundColor: "#082d2399",
    borderColor: "#bce8d144",
  },
  visText: {
    fontFamily: t.body,
    fontSize: 11,
    fontWeight: "700",
  },
  signInPill: {
    backgroundColor: "#ffce49",
    borderRadius: 99,
    borderWidth: 1.4,
    borderColor: "#603e22",
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  signInPillText: {
    fontFamily: t.body,
    fontSize: 12,
    fontWeight: "700",
    color: "#522d0c",
  },
  section: {
    width: "100%",
    gap: 10,
  },
  card: {
    width: "100%",
    backgroundColor: "#fffdf5",
    padding: 13,
    borderRadius: 22,
    borderWidth: 1.6,
    borderColor: "#7c4f2a42",
    boxShadow: "0 3px 0 #5c3a1d24, inset 0 2px 0 #ffffff",
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  clearLink: {
    fontFamily: t.body,
    fontSize: 12,
    fontWeight: "700",
    color: "#125542",
  },
  chip: {
    backgroundColor: "#e4f4e6",
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  chipText: {
    fontFamily: t.body,
    fontSize: 11,
    fontWeight: "700",
    color: "#125542",
  },
  sceneFrame: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff8e1",
    overflow: "hidden",
    boxShadow: "0 3px 8px #06211938",
  },
  soonCard: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 1.6,
    borderColor: "#543115",
    backgroundColor: "#114f3d",
    padding: 14,
    gap: 6,
    boxShadow: "0 4px 0 #092c22",
  },
  soonBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#082d23",
    borderRadius: 99,
    borderWidth: 1,
    borderColor: "#ffe19a55",
    paddingHorizontal: 9,
    paddingVertical: 2.5,
  },
  soonBadgeText: {
    fontFamily: t.body,
    fontSize: 9.5,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#ffe58f",
  },
  soonSub: {
    fontFamily: t.body,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#bce8d1",
  },
  soonTitle: {
    fontFamily: "BloomDisplay",
    fontSize: 19,
    color: "#fffdf6",
  },
  soonCopy: {
    fontFamily: t.body,
    fontSize: 12.5,
    lineHeight: 17,
    color: "#d2f7de",
  },
});

