import { guardianRewards } from "../adventure/catalog";
import { seasonFor, seasonalFlowers } from "../../content/season";
import { rewardSeeds } from "../botany/quests";
import type { Save } from "../../progress/game";

export const worlds = [
  [
    "Cherry Blossom",
    "#87dceb",
    "#ffe5c0",
    "#ffa3bd",
    "#b4de72",
    "#3f9564",
    "Petal shower",
  ],
  [
    "Tropical Summer",
    "#46c3ef",
    "#fff6b0",
    "#60cf7d",
    "#c3e571",
    "#128378",
    "Sun rays",
  ],
  ["Monsoon", "#496da6", "#afe5de", "#58bca1", "#80d297", "#23767c", "Rainbow"],
  [
    "Autumn Forest",
    "#ed906e",
    "#ffe594",
    "#ee7744",
    "#fbc468",
    "#ab6046",
    "Falling leaves",
  ],
  [
    "Winter",
    "#80adde",
    "#f4edff",
    "#cfe2fc",
    "#e0f1ff",
    "#648ac2",
    "Ice crystals",
  ],
  [
    "Festival of Lights",
    "#3b285d",
    "#f99876",
    "#bc5672",
    "#b7929f",
    "#504b7b",
    "Sky lanterns",
  ],
  [
    "Aurora",
    "#16284b",
    "#4cd5b4",
    "#6c74aa",
    "#85e1cc",
    "#38508c",
    "Northern lights",
  ],
  [
    "Floating Islands",
    "#8483cc",
    "#ffdfef",
    "#c786eb",
    "#a0eac4",
    "#67549d",
    "Cloud isles",
  ],
] as const;
export const weather = ["Clear", "Rain", "Snow", "Moonlight"];
export const milestones = [
  [1, "First flower"],
  [5, "Butterflies"],
  [10, "Lotus pond"],
  [25, "Wooden bridge"],
  [50, "Fireflies"],
  [100, "Waterfall"],
  [250, "Floating orchard"],
  [500, "Enchanted forest"],
  [750, "Celestial canopy"],
  [1000, "Sky palace"],
] as const;
export const evolution = [
  [0, "Seedling"],
  [5, "Sprout"],
  [25, "Blossom"],
  [100, "Garden guardian"],
  [500, "Celestial guardian"],
] as const;
export const accessories = [
  [0, "Bare"],
  [1, "Bow"],
  [5, "Daisy"],
  [25, "Crown"],
] as const;
export const ornaments = [
  [0, "Lantern"],
  [2, "Toadstools"],
  [10, "Windmill"],
  [50, "Star garland"],
] as const;

export function features(save: Save) {
  const n = save.order.length;
  const season = seasonFor(save.world?.season);
  const sky = weather[save.world?.weather ?? 0]
    ? (save.world?.weather ?? 0)
    : 0;
  const tier = evolution.filter(([level]) => n >= level).length - 1;
  const stage = milestones.filter(([level]) => n >= level).length;
  const claimed = save.world?.rewards?.length ?? 0;
  const guardians =
    save.world?.stages?.filter((id) => /^guardian-\d+$/.test(id)).length ?? 0;
  const decor = ornaments.map(
    ([min], i) => n >= min && !!save.world?.decor?.includes(i),
  );
  const accessory = save.world?.accessory ?? 0;
  return {
    n,
    season,
    sky,
    tier,
    stage,
    claimed,
    guardians,
    decor,
    accessory: n >= accessories[accessory]?.[0] ? accessory : 0,
  };
}

// Limit scene work to the five newest Classic plants, even after all 1,000.
export function planting(save: Save) {
  const planted = (save.world?.slots ?? []).slice(0, 5);
  for (let i = save.order.length - 1; i >= 0 && planted.length < 5; i--) {
    const seed = save.records["classic/" + save.order[i]]?.flowers[0]?.seed;
    if (seed !== undefined && !planted.includes(seed)) planted.push(seed);
  }
  for (const seed of save.world?.hybrids ?? []) {
    if (planted.length === 5) break;
    if (!planted.includes(seed)) planted.push(seed);
  }
  return planted;
}

// The full inventory is built only while the arrangement editor is open.
export function inventory(save: Save) {
  const seeds = new Set([...(save.world?.hybrids ?? []), ...save.crosses]);
  for (const seed of save.world?.treasures ?? []) seeds.add(seed);
  for (const g of guardianRewards(save.world?.stages)) seeds.add(g.seed);
  seasonalFlowers.forEach((seed, i) => {
    if (save.world?.stages?.includes("season-" + i)) seeds.add(seed);
  });
  for (const id of save.world?.rewards ?? [])
    if (Number.isInteger(rewardSeeds[id])) seeds.add(rewardSeeds[id]);
  for (const record of Object.values(save.records))
    for (const bloom of record.flowers) seeds.add(bloom.seed);
  return [...seeds];
}

export function arrange(planted: number[], slot: number, seed: number) {
  const result = planted.slice(0, 5);
  const index = Math.min(slot, result.length, 4);
  const other = result.indexOf(seed);
  if (other >= 0 && index === result.length) return result;
  if (other >= 0) result[other] = result[index];
  result[index] = seed;
  return result;
}

// Reserved decoration codes identify which earned pair is currently on display.
const badgeBase = 10000;
export const guardianPairs = [
  ["butterfly", "Nectar arch"],
  ["frog", "Lotus fountain"],
  ["owl", "Willow shrine"],
  ["acorn", "Amber gate"],
  ["duck", "Rain bell"],
  ["cat", "Moon dial"],
  ["bear", "Glacier shrine"],
  ["axolotl", "Twilight gate"],
  ["chick", "Dawn bell"],
  ["turtle", "Dew dial"],
  ["fox", "Phoenix shrine"],
  ["panda", "Cloud arch"],
  ["ladybug", "Poppy bell"],
  ["bunny", "Mist dial"],
  ["cactus", "Solar shrine"],
  ["otter", "Aurora gate"],
  ["peach", "Pearl bell"],
  ["bee", "Ember dial"],
  ["mushroom", "Star shrine"],
  ["pip", "Morning arch"],
  ["crown", "Eternal fountain"],
] as const;
export const pairIndex = (level: number) => (level === 25 ? 0 : level / 50);
export function displayGuardian(decor: number[] = [], level: number) {
  return [
    ...decor.filter((code) => code < badgeBase || code > badgeBase + 1000),
    badgeBase + level,
  ];
}
export function selectedGuardian(save: Save) {
  const earned = guardianRewards(save.world?.stages);
  return (
    earned.find(({ level }) =>
      save.world?.decor?.includes(badgeBase + level),
    ) ?? earned[earned.length - 1]
  );
}

export function nextDiscovery(save: Save) {
  if (!save.order.length || !save.pip) return;
  const tier = features(save).tier;
  return evolution
    .slice(0, tier + 1)
    .map((_, i) => 0xb0000 + i * 33)
    .find((seed) => !save.world?.treasures?.includes(seed));
}

export function uncover(save: Save, seed: number) {
  if (
    nextDiscovery(save) !== seed ||
    (save.world?.treasures?.length ?? 0) >= 256
  )
    return save;
  return {
    ...save,
    world: {
      ...save.world,
      treasures: [...(save.world?.treasures ?? []), seed],
    },
  };
}
