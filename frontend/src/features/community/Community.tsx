import { useSeedDay } from "../../hooks/useSeedDay";
import React, { useState } from "react";
import { Text, TextInput, View, useWindowDimensions } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Heading, Tile, ui } from "../../components/layout";
import { Btn, s } from "../../components/controls";
import { plantPrize } from "../botany/weeklyGoals";
import { Flower, name } from "../../components/art";
import { t } from "../../components/theme";
import type { ScreenProps } from "../../hooks/useGame";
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
type Visit = {
  name: string;
  planted: number;
  slots?: number[];
  season?: number;
  weather?: number;
  decor?: number[];
};
type Gallery = { gardens: Visit[]; more: boolean };
const format = (n: number) => n.toLocaleString("en-US");
const card = {
  backgroundColor: t.paper,
  padding: 14,
  borderRadius: 20,
  gap: 8,
};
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
    <View style={card}>
      <Text style={ui.over}>Today’s garden</Text>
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

function Visits({ user, save, set, backup, go }: ScreenProps) {
  const { width } = useWindowDimensions();
  const [after, page] = useState("");
  const [input, type] = useState("");
  const [name, search] = useState("");
  const [selected, visit] = useState("");
  const open = save.world?.publicGarden === true;
  const query = name
    ? "?name=" + encodeURIComponent(name)
    : after
      ? "?after=" + encodeURIComponent(after)
      : "";
  const { data, isError, refetch } = useQuery({
    queryKey: ["community", "gardens", after, name, backup.synced, open],
    queryFn: () => request<Gallery>("community/gardens" + query, "GET"),
    staleTime: 0,
    gcTime: 0,
    networkMode: "always",
    refetchInterval: 30000,
  });
  const guest = data?.gardens.find((item) => item.name === selected);
  function find(value: string, cursor = "") {
    search(value.trim());
    page(cursor);
    visit("");
  }
  return (
    <>
      <Text style={s.heading}>Garden visits</Text>
      {user ? (
        <>
          <Text style={ui.small}>
            Visitors can see {user.name}, your planted count, displayed flowers,
            season, weather and decorations.
          </Text>
          <Btn
            title={
              open ? "Make my garden private" : "Open my garden to visitors"
            }
            action={() =>
              set((prev) => ({
                ...prev,
                world: {
                  ...prev.world,
                  publicGarden: !open,
                  ...(!open ? { slots: planting(prev) } : {}),
                },
              }))
            }
          />
          {!backup.synced && (
            <Text style={ui.small}>
              Visibility changes take effect after sync. {backup.status}
            </Text>
          )}
        </>
      ) : (
        <Btn title="Sign in to host visitors" action={() => go("signin")} />
      )}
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
        <Btn title="Find" action={() => find(input)} />
      </View>
      {isError ? (
        <Retry reload={refetch} />
      ) : !data ? (
        <Text style={ui.small}>Looking for gardens…</Text>
      ) : guest ? (
        <>
          <Text style={s.text}>
            {guest.name} · {guest.planted} planted
          </Text>
          <GardenScene
            width={Math.min(width - 68, 350)}
            save={{
              ...initial,
              order: Array.from({ length: guest.planted }, (_, i) => i),
              world: {
                slots: guest.slots,
                weather: guest.weather,
                season: guest.season,
                decor: guest.decor,
              },
            }}
          />
          <Btn title="Leave garden" action={() => visit("")} />
        </>
      ) : (
        <>
          {data.gardens.length === 0 && (
            <Text style={ui.small}>
              {name
                ? "No open garden with this name."
                : "No gardens open on this page yet."}
            </Text>
          )}
          {data.gardens.map((g) => (
            <Tile
              key={g.name}
              title={g.name}
              note={"Visit · " + g.planted + " planted"}
              art={<Flower seed={g.slots?.[0] ?? 0} size={34} />}
              action={() => visit(g.name)}
            />
          ))}
          <View style={s.row}>
            {after || name ? (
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
                title="Next gardens"
                action={() =>
                  find("", data.gardens[data.gardens.length - 1].name)
                }
              />
            )}
          </View>
        </>
      )}
    </>
  );
}

export function Community(props: ScreenProps) {
  const { go, user, journal } = props;
  const { width } = useWindowDimensions();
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
      <Tile
        title="Bloom Together"
        note="Send a flower challenge"
        icon="share"
        action={() => go("together")}
      />
      <Tile title="Top 50" icon="cup" action={() => go("ranking")} />
      <Tile
        title="Daily Seed"
        icon="calendar"
        note="Compare your bloom"
        action={() => go("daily")}
      />
      <DailyCommunity {...props} />
      <View style={[card, { alignItems: "center" }]}>
        <Text style={ui.over}>Weekly forest · Mondays UTC</Text>
        {data ? (
          <>
            <GardenScene
              width={Math.min(width - 84, 340)}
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
                    stage === 4 ? ["season-" + (week % 8), "guardian-25"] : [],
                  rewards: stage >= 3 ? ["combo"] : [],
                  slots: [12, 52, 97, 145, reward].slice(
                    0,
                    ratio ? stage + 1 : 0,
                  ),
                },
              }}
            />
            <Text style={s.text}>
              {
                [
                  "Bring back the butterflies",
                  "Fill the pond",
                  "Build the bridge",
                  "Grow the forest",
                  "Forest restored!",
                ][stage]
              }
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
              style={{
                width: "100%",
                height: 10,
                backgroundColor: t.sage,
                borderRadius: 5,
              }}
            >
              <View
                style={{
                  height: 10,
                  width: `${ratio * 100}%`,
                  backgroundColor: t.ink,
                  borderRadius: 5,
                }}
              />
            </View>
            <Text style={s.text}>
              {format(data.flowers)} / {format(data.goal)} flowers
            </Text>
            <Text style={ui.small}>
              {format(data.contributors)} contributors
              {user ? " · Yours " + format(data.mine) : ""}
            </Text>
            <Text style={ui.small}>
              Each different puzzle you finish counts once a week after
              verification. The goal grows with last week’s community.
            </Text>
            <View style={s.row}>
              <Flower seed={reward} size={48} layer />
              <Text style={ui.small}>Forest gift · {name(reward)}</Text>
            </View>
            {stage === 4 && data.mine > 0 ? (
              <Btn
                title={unlocked ? "Replant forest gift" : "Claim forest gift"}
                action={() => props.set((v) => plantPrize(v, reward))}
              />
            ) : (
              <Text style={ui.small}>
                Contribute once and restore the forest to unlock this flower.
              </Text>
            )}
            <Btn
              title={user ? "Plant a flower" : "Sign in to contribute"}
              action={() => go(user ? "classic" : "signin")}
            />
          </>
        ) : (
          !isError && <Text style={ui.small}>Gathering flowers…</Text>
        )}
        {isError && <Retry reload={refetch} />}
      </View>
      <Visits {...props} />
    </>
  );
}
