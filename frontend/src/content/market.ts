import { companions, type CompanionId } from "./companions";
import type { Save } from "../progress/game";

export type MarketCategory =
  | "companion"
  | "accessory"
  | "prop"
  | "theme"
  | "sound";

export type MarketItem = {
  id: string;
  category: MarketCategory;
  title: string;
  description: string;
  price: number;
  targetId: string;
  tier: "Meadow" | "Woodland" | "Rare" | "Mythic";
  accent: string;
  powerTitle?: string;
  powerSummary?: string;
};

export type CompanionPowerKind =
  | "classic"
  | "daily"
  | "endless"
  | "trail"
  | "perfect"
  | "lesson"
  | "alternate"
  | "fusion"
  | "season"
  | "secret"
  | "quest"
  | "shared"
  | "weekly"
  | "guardian"
  | "globalPct";

export type CompanionPower = {
  title: string;
  summary: string;
  kind: CompanionPowerKind;
  amount: number;
};

export const companionPowers: Record<CompanionId, CompanionPower> = {
  pip: {
    title: "First Sprout",
    summary: "+1 coin per Classic clear",
    kind: "classic",
    amount: 1,
  },
  mushroom: {
    title: "Curious Guide",
    summary: "+1 coin per Daily Seed clear",
    kind: "daily",
    amount: 1,
  },
  acorn: {
    title: "Steady Roots",
    summary: "+1 coin per Endless clear",
    kind: "endless",
    amount: 1,
  },
  cactus: {
    title: "Desert Grit",
    summary: "+2 coins per Classic clear",
    kind: "classic",
    amount: 2,
  },
  peach: {
    title: "Sweet Harvest",
    summary: "+3 coins per Butterfly Trail clear",
    kind: "trail",
    amount: 3,
  },
  bunny: {
    title: "Lucky Hop",
    summary: "+3 coins per Perfect shortest solve",
    kind: "perfect",
    amount: 3,
  },
  frog: {
    title: "Lily Leap",
    summary: "+4 coins per Endless clear",
    kind: "endless",
    amount: 4,
  },
  duck: {
    title: "Morning Dew",
    summary: "+5 coins per Daily Seed clear",
    kind: "daily",
    amount: 5,
  },
  chick: {
    title: "Early Bird",
    summary: "+6 coins per Magic Lesson clear",
    kind: "lesson",
    amount: 6,
  },
  cat: {
    title: "Twin Whiskers",
    summary: "+6 coins per Masterpiece alternate route",
    kind: "alternate",
    amount: 6,
  },
  fox: {
    title: "Swift Spark",
    summary: "+6 coins per 4+ flower fusion",
    kind: "fusion",
    amount: 6,
  },
  bear: {
    title: "Forest Bounty",
    summary: "+8 coins per Seasonal stage clear",
    kind: "season",
    amount: 8,
  },
  turtle: {
    title: "Ancient Wisdom",
    summary: "+10 coins per Secret Garden clear",
    kind: "secret",
    amount: 10,
  },
  bee: {
    title: "Golden Nectar",
    summary: "+12 coins per Field Guide quest",
    kind: "quest",
    amount: 12,
  },
  ladybug: {
    title: "Shared Luck",
    summary: "+15 coins per Bloom Together hybrid",
    kind: "shared",
    amount: 15,
  },
  panda: {
    title: "Bamboo Harmony",
    summary: "+20 coins per Weekly Bloom clear",
    kind: "weekly",
    amount: 20,
  },
  otter: {
    title: "Flowing Stream",
    summary: "+15 coins per Guardian stage clear",
    kind: "guardian",
    amount: 15,
  },
  owl: {
    title: "Starlight Mastery",
    summary: "+5% global Bloom Coins across all modes",
    kind: "globalPct",
    amount: 5,
  },
  butterfly: {
    title: "Prismatic Wings",
    summary: "+8% global Bloom Coins across all modes",
    kind: "globalPct",
    amount: 8,
  },
  axolotl: {
    title: "Celestial Aura",
    summary: "+12% global Bloom Coins across all modes",
    kind: "globalPct",
    amount: 12,
  },
};

export const freeCompanions: ReadonlySet<CompanionId> = new Set([
  "pip",
  "mushroom",
  "acorn",
]);

export const companionItemId = (id: CompanionId) => "companion_" + id;

const companionPricing: Record<
  Exclude<CompanionId, "pip" | "mushroom" | "acorn">,
  { price: number; tier: MarketItem["tier"]; accent: string; note: string }
> = {
  cactus: { price: 450, tier: "Meadow", accent: "#7ec87b", note: "Prickly desert pal" },
  peach: { price: 650, tier: "Meadow", accent: "#ffb3b8", note: "Sweet orchard friend" },
  bunny: { price: 900, tier: "Meadow", accent: "#f8d9e4", note: "Bouncy clover hopper" },
  frog: { price: 1200, tier: "Meadow", accent: "#88d48c", note: "Lily-pad dreamer" },
  duck: { price: 1500, tier: "Meadow", accent: "#ffe074", note: "Sunny pond explorer" },
  chick: { price: 1800, tier: "Meadow", accent: "#ffea8f", note: "Cheerful morning singer" },
  cat: { price: 2800, tier: "Woodland", accent: "#f4c08d", note: "Curious sunbeam napper" },
  fox: { price: 3600, tier: "Woodland", accent: "#f69463", note: "Swift autumn guide" },
  bear: { price: 4500, tier: "Woodland", accent: "#cfa07a", note: "Cozy forest keeper" },
  turtle: { price: 5500, tier: "Woodland", accent: "#7cc1a4", note: "Patient mossy traveler" },
  bee: { price: 6800, tier: "Woodland", accent: "#ffd24d", note: "Golden pollen dancer" },
  ladybug: { price: 8000, tier: "Woodland", accent: "#f07272", note: "Lucky petal scout" },
  panda: { price: 12000, tier: "Rare", accent: "#d8e7d6", note: "Bamboo grove sage" },
  otter: { price: 16000, tier: "Rare", accent: "#8ecae6", note: "Playful river spirit" },
  owl: { price: 25000, tier: "Rare", accent: "#c5b4e3", note: "Wise starlight watcher" },
  butterfly: { price: 45000, tier: "Mythic", accent: "#d8a8ff", note: "Shimmering wing weaver" },
  axolotl: { price: 80000, tier: "Mythic", accent: "#ffaad4", note: "Luminous lake guardian" },
};

const companionItems: MarketItem[] = companions
  .filter(
    (c): c is Extract<(typeof companions)[number], { id: Exclude<CompanionId, "pip" | "mushroom" | "acorn"> }> =>
      !freeCompanions.has(c.id),
  )
  .map((c) => {
    const info = companionPricing[c.id];
    const power = companionPowers[c.id];
    return {
      id: companionItemId(c.id),
      category: "companion" as const,
      title: c.name,
      description: `${c.species[0].toUpperCase() + c.species.slice(1)} · ${info.note}`,
      price: info.price,
      targetId: c.id,
      tier: info.tier,
      accent: info.accent,
      powerTitle: power.title,
      powerSummary: power.summary,
    };
  })
  .sort((a, b) => a.price - b.price);

export const boardThemes = {
  meadow_classic: {
    title: "Meadow Classic",
    sky: ["#83d9ed", "#dcf9ee", "#ffedac"],
    lawn: ["#94d378", "#d2ed8c", "#e0f4a9", "#c6ea9a", "#79c67a"],
  },
  sakura_dawn: {
    title: "Sakura Dawn",
    sky: ["#f7a8c4", "#ffd9e6", "#fff1d0"],
    lawn: ["#9ad29c", "#cdeab4", "#e7f5c6", "#c2e4b0", "#7fb988"],
  },
  moonlit_lake: {
    title: "Moonlit Lake",
    sky: ["#2a3f6f", "#4b699e", "#9cc2dc"],
    lawn: ["#4e8a78", "#6da88d", "#87bfa2", "#629b84", "#3d7163"],
  },
  autumn_parchment: {
    title: "Autumn Parchment",
    sky: ["#e8986b", "#f8cfa1", "#fff2c9"],
    lawn: ["#b7c768", "#d8d87d", "#ebe6a2", "#d4cd7a", "#99ab56"],
  },
  starlight_mist: {
    title: "Starlight Mist",
    sky: ["#3c366b", "#6e65a8", "#d1b3e8"],
    lawn: ["#649b94", "#86bcae", "#a5d4c4", "#7ab0a3", "#4c8079"],
  },
  golden_sunburst: {
    title: "Golden Sunburst",
    sky: ["#f2b749", "#ffe08a", "#fff9d6"],
    lawn: ["#a2d46e", "#d5eb83", "#ecf7a6", "#cbe685", "#81bd65"],
  },
} as const;
export type BoardThemeId = keyof typeof boardThemes;

export const soundPacks = {
  marimba: {
    title: "Marimba",
    wave: "sine" as OscillatorType,
    attack: 0.018,
    decay: 1.0,
    detune: 0,
  },
  music_box: {
    title: "Music Box",
    wave: "triangle" as OscillatorType,
    attack: 0.006,
    decay: 0.85,
    detune: 4,
  },
  harp: {
    title: "Garden Harp",
    wave: "sine" as OscillatorType,
    attack: 0.01,
    decay: 1.45,
    detune: -3,
  },
  crystal_bells: {
    title: "Crystal Bells",
    wave: "triangle" as OscillatorType,
    attack: 0.004,
    decay: 1.25,
    detune: 8,
  },
} as const;
export type SoundPackId = keyof typeof soundPacks;

export const marketCatalog: readonly MarketItem[] = [
  ...companionItems,
  // Accessories
  {
    id: "accessory_leaf_hat",
    category: "accessory",
    title: "Leaf Hat",
    description: "A cozy clover cap for your companion",
    price: 350,
    targetId: "leaf_hat",
    tier: "Meadow",
    accent: "#7ec87b",
  },
  {
    id: "accessory_scarf",
    category: "accessory",
    title: "Petal Scarf",
    description: "Warm woven scarf for breezy meadows",
    price: 750,
    targetId: "scarf",
    tier: "Meadow",
    accent: "#ff9b85",
  },
  {
    id: "accessory_glasses",
    category: "accessory",
    title: "Tiny Glasses",
    description: "Scholarly frames for puzzle masters",
    price: 1400,
    targetId: "glasses",
    tier: "Woodland",
    accent: "#8ecae6",
  },
  {
    id: "accessory_cape",
    category: "accessory",
    title: "Flower Cape",
    description: "Flowing botanical cape for adventures",
    price: 2200,
    targetId: "cape",
    tier: "Woodland",
    accent: "#d8a8ff",
  },
  {
    id: "accessory_star_halo",
    category: "accessory",
    title: "Star Halo",
    description: "Glowing constellation ring above your buddy",
    price: 3500,
    targetId: "star_halo",
    tier: "Rare",
    accent: "#ffd65c",
  },
  // Garden Props
  {
    id: "prop_wind_chimes",
    category: "prop",
    title: "Wind Chimes",
    description: "Hanging bamboo chimes in your garden",
    price: 600,
    targetId: "wind_chimes",
    tier: "Meadow",
    accent: "#c5e4a3",
  },
  {
    id: "prop_glow_mushrooms",
    category: "prop",
    title: "Glow Mushrooms",
    description: "Bioluminescent caps that shimmer at dusk",
    price: 1400,
    targetId: "glow_mushrooms",
    tier: "Meadow",
    accent: "#8df0d8",
  },
  {
    id: "prop_koi_pond",
    category: "prop",
    title: "Koi Pond",
    description: "Tranquil garden pool with swimming koi",
    price: 3000,
    targetId: "koi_pond",
    tier: "Woodland",
    accent: "#72c8f0",
  },
  {
    id: "prop_stone_bridge",
    category: "prop",
    title: "Stone Bridge",
    description: "Moss-lined arch crossing the meadow stream",
    price: 5500,
    targetId: "stone_bridge",
    tier: "Woodland",
    accent: "#c7c4b8",
  },
  {
    id: "prop_tea_pavilion",
    category: "prop",
    title: "Tea Pavilion",
    description: "Quiet wooden gazebo for garden visitors",
    price: 9000,
    targetId: "tea_pavilion",
    tier: "Rare",
    accent: "#f3c583",
  },
  {
    id: "prop_crystal_fountain",
    category: "prop",
    title: "Crystal Fountain",
    description: "Radiant centerpiece sparkling with dew",
    price: 15000,
    targetId: "crystal_fountain",
    tier: "Mythic",
    accent: "#b8e7ff",
  },
  // Board Themes
  {
    id: "theme_sakura_dawn",
    category: "theme",
    title: "Sakura Dawn",
    description: "Blush pink sky over a soft spring valley",
    price: 1200,
    targetId: "sakura_dawn",
    tier: "Meadow",
    accent: "#f7a8c4",
  },
  {
    id: "theme_autumn_parchment",
    category: "theme",
    title: "Autumn Parchment",
    description: "Warm amber horizon and golden grass",
    price: 2000,
    targetId: "autumn_parchment",
    tier: "Woodland",
    accent: "#e8986b",
  },
  {
    id: "theme_moonlit_lake",
    category: "theme",
    title: "Moonlit Lake",
    description: "Deep indigo twilight for calm night solving",
    price: 3500,
    targetId: "moonlit_lake",
    tier: "Woodland",
    accent: "#4b699e",
  },
  {
    id: "theme_starlight_mist",
    category: "theme",
    title: "Starlight Mist",
    description: "Lavender aurora mist across the valley",
    price: 5500,
    targetId: "starlight_mist",
    tier: "Rare",
    accent: "#9f87db",
  },
  {
    id: "theme_golden_sunburst",
    category: "theme",
    title: "Golden Sunburst",
    description: "Radiant solstice light over lush meadows",
    price: 8000,
    targetId: "golden_sunburst",
    tier: "Mythic",
    accent: "#f2b749",
  },
  // Sound Packs
  {
    id: "sound_music_box",
    category: "sound",
    title: "Music Box",
    description: "Delicate plucked chimes for every merge",
    price: 1500,
    targetId: "music_box",
    tier: "Meadow",
    accent: "#ffd685",
  },
  {
    id: "sound_harp",
    category: "sound",
    title: "Garden Harp",
    description: "Warm resonant strings with long sustain",
    price: 3200,
    targetId: "harp",
    tier: "Woodland",
    accent: "#b5e8c3",
  },
  {
    id: "sound_crystal_bells",
    category: "sound",
    title: "Crystal Bells",
    description: "Shimmering glassy overtones for symphonies",
    price: 6000,
    targetId: "crystal_bells",
    tier: "Rare",
    accent: "#b8e7ff",
  },
];

export const marketById: Readonly<Record<string, MarketItem>> =
  Object.fromEntries(marketCatalog.map((item) => [item.id, item]));

export const collectorMilestones = [
  [0, "Sprout Saver"],
  [1000, "Seed Collector"],
  [10000, "Meadow Keeper"],
  [50000, "Botanical Curator"],
  [250000, "Golden Gardener"],
  [1000000, "Celestial Patron"],
] as const;

export function collectorRank(lifetime: number) {
  let current: (typeof collectorMilestones)[number] = collectorMilestones[0];
  let next: (typeof collectorMilestones)[number] | undefined;
  for (let i = 0; i < collectorMilestones.length; i++) {
    if (lifetime >= collectorMilestones[i][0]) {
      current = collectorMilestones[i];
      next = collectorMilestones[i + 1];
    }
  }
  return {
    title: current[1],
    floor: current[0],
    nextTitle: next?.[1],
    nextAt: next?.[0],
  };
}

export function isCompanionUnlocked(save: Save, id: CompanionId): boolean {
  if (freeCompanions.has(id)) return true;
  if (save.companion === id) return true; // Grandfather existing selection
  return !!save.world?.unlocked?.includes(companionItemId(id));
}

export function isItemUnlocked(save: Save, itemId: string): boolean {
  const item = marketById[itemId];
  if (!item) return false;
  if (item.category === "companion")
    return isCompanionUnlocked(save, item.targetId as CompanionId);
  return !!save.world?.unlocked?.includes(itemId);
}
