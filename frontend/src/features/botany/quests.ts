export const rewardSeeds: Record<string, number> = {
  swift: 9120,
  combo: 9515,
  daily: 16741,
  routes: 16039,
  hybrid: 16518,
  mastery: 28961,
  guardian: 33535,
  twins: 41508,
  elusive: 51612,
  graft: 60298,
};
import { campaign, classic } from "../../content/catalog";
import { peakMerge, variety } from "../../engine/fusion";
import type { Save } from "../../progress/game";
import { meadowMastery } from "../../progress/mastery";
import type { Screen } from "../../navigation/routes";

export const rewardNames: Record<number, string> = {
  [rewardSeeds.swift]: "Meadow Daisy",
  [rewardSeeds.combo]: "Crystal Lotus",
  [rewardSeeds.daily]: "Monsoon Lily",
  [rewardSeeds.routes]: "Moonlight Orchid",
  [rewardSeeds.hybrid]: "Aurora Dahlia",
  [rewardSeeds.mastery]: "Celestial Lotus",
  [rewardSeeds.guardian]: "Eternal Bloom",
  [rewardSeeds.twins]: "Twin Starbell",
  [rewardSeeds.elusive]: "Wandering Iris",
  [rewardSeeds.graft]: "Friendship Lotus",
};
export const rarities = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Mythical",
];
// Keep rewards deterministic. A player can replay any route to meet a goal.
export function fieldGuide(save: Save) {
  const found = new Set(save.world?.species);
  let twins = false,
    elusive = false;
  let peak = save.world?.peak ?? 0,
    alternate = !!save.world?.alternate,
    swift = false,
    daily = false;
  for (const [key, record] of Object.entries(save.records)) {
    if (key.startsWith("classic/")) {
      const p = campaign[Number(key.slice(8))];
      const optimal = classic[p.i].shortest;
      twins ||=
        record.flowers.filter((f) => f.path.length === optimal).length >= 2;
      elusive ||= record.flowers.some((f) => f.path.length > optimal);
    }
    swift ||= record.best <= 3;
    alternate ||= record.flowers.length > 1;
    daily ||= key.startsWith("daily/");
    for (const flower of record.flowers) {
      found.add(variety(flower.seed));
      if (peak < 6 && key.startsWith("classic/"))
        peak = Math.max(
          peak,
          peakMerge(campaign[Number(key.slice(8))].board, flower.path),
        );
    }
  }
  const n = save.order.length;
  const perfect =
    n >= 10 &&
    Array.from({ length: campaign.length / 10 }, (_, i) => i).some(
      (i) => meadowMastery(save.records, i).gold === 10,
    );
  const tasks: {
    id: string;
    goal: string;
    reward: string;
    seed: number;
    rarity: number;
    done: boolean;
    route: Screen;
    available: boolean;
  }[] = [
    {
      id: "swift",
      goal: "Finish in three moves or fewer",
      reward: rewardNames[rewardSeeds.swift],
      seed: rewardSeeds.swift,
      rarity: 0,
      done: swift,
      route: "classic",
      available: true,
    },
    {
      id: "combo",
      goal: "Gather six flowers in one move",
      reward: rewardNames[rewardSeeds.combo],
      seed: rewardSeeds.combo,
      rarity: 1,
      done: peak >= 6,
      route: "classic",
      available: true,
    },
    {
      id: "daily",
      goal: "Grow a Daily Seed",
      reward: rewardNames[rewardSeeds.daily],
      seed: rewardSeeds.daily,
      rarity: 2,
      done: daily,
      route: "daily",
      available: true,
    },
    {
      id: "routes",
      goal: "Find two solutions to one puzzle",
      reward: rewardNames[rewardSeeds.routes],
      seed: rewardSeeds.routes,
      rarity: 2,
      done: alternate,
      route: "masterpiece",
      available: n > 0,
    },
    {
      id: "hybrid",
      goal: "Cross two garden flowers",
      reward: rewardNames[rewardSeeds.hybrid],
      seed: rewardSeeds.hybrid,
      rarity: 3,
      done: save.crosses.length > 0,
      route: "treasures",
      available: n >= 2,
    },
    {
      id: "mastery",
      goal: "Earn gold across a full meadow",
      reward: rewardNames[rewardSeeds.mastery],
      seed: rewardSeeds.mastery,
      rarity: 4,
      done: perfect,
      route: "discoveries",
      available: n >= 5,
    },
    {
      id: "guardian",
      goal: "Complete a guardian encounter",
      reward: rewardNames[rewardSeeds.guardian],
      seed: rewardSeeds.guardian,
      rarity: 5,
      done: !!save.world?.stages?.some((id) => /^guardian-\d+$/.test(id)),
      route: "adventure",
      available: n >= 25,
    },
    {
      id: "twins",
      goal: "Find two shortest routes on one Classic board",
      reward: rewardNames[rewardSeeds.twins],
      seed: rewardSeeds.twins,
      rarity: 3,
      done: twins,
      route: "classic",
      available: n > 0,
    },
    {
      id: "elusive",
      goal: "Win Classic with a longer route",
      reward: rewardNames[rewardSeeds.elusive],
      seed: rewardSeeds.elusive,
      rarity: 2,
      done: elusive,
      route: "classic",
      available: n > 0,
    },
    {
      id: "graft",
      goal: "Grow a hybrid through Bloom Together",
      reward: rewardNames[rewardSeeds.graft],
      seed: rewardSeeds.graft,
      rarity: 4,
      done: !!save.world?.hybrids?.length,
      route: "together",
      available: n > 0,
    },
  ];
  const remaining = tasks.filter(
    (t) => (t.available || t.done) && !save.world?.rewards?.includes(t.id),
  );
  const preferred = save.world?.quests ?? [];
  const active = Array.from(
    new Set([...preferred, ...remaining.map((t) => t.id)]),
  )
    .flatMap((id) => remaining.filter((t) => t.id === id))
    .slice(0, 3);
  return { tasks, active, remaining, found };
}
export function claim(save: Save, id: string): Save {
  const task = fieldGuide(save).remaining.find((t) => t.id === id);
  if (!task?.done) return save;
  return {
    ...save,
    world: {
      ...save.world,
      rewards: [...(save.world?.rewards ?? []), id],
      slots: [
        task.seed,
        ...(save.world?.slots ?? []).filter((x) => x !== task.seed),
      ].slice(0, 5),
    },
  };
}
