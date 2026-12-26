export const companions = [
  // Free Starters
  { id: "pip", name: "Pip", species: "sprout" },
  { id: "mushroom", name: "Dot", species: "mushroom" },
  { id: "acorn", name: "Oak", species: "acorn" },
  // Meadow (450 – 1,800)
  { id: "cactus", name: "Spike", species: "cactus" },
  { id: "peach", name: "Peach", species: "peach" },
  { id: "bunny", name: "Mochi", species: "bunny" },
  { id: "frog", name: "Hop", species: "frog" },
  { id: "duck", name: "Sunny", species: "duck" },
  { id: "chick", name: "Peep", species: "chick" },
  // Woodland (2,800 – 8,000)
  { id: "cat", name: "Miso", species: "cat" },
  { id: "fox", name: "Ember", species: "fox" },
  { id: "bear", name: "Maple", species: "bear" },
  { id: "turtle", name: "Moss", species: "turtle" },
  { id: "bee", name: "Buzz", species: "bee" },
  { id: "ladybug", name: "Ruby", species: "ladybug" },
  // Rare (12,000 – 25,000)
  { id: "panda", name: "Bao", species: "panda" },
  { id: "otter", name: "River", species: "otter" },
  { id: "owl", name: "Hoot", species: "owl" },
  // Mythic (45,000 – 80,000)
  { id: "butterfly", name: "Iris", species: "butterfly" },
  { id: "axolotl", name: "Lumi", species: "axolotl" },
] as const;
export type CompanionId = (typeof companions)[number]["id"];
export function companionFor(id?: CompanionId) {
  return companions.find((c) => c.id === id) ?? companions[0];
}
