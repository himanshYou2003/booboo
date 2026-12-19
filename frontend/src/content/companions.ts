export const companions = [
  { id: "pip", name: "Pip", species: "sprout" },
  { id: "mushroom", name: "Dot", species: "mushroom" },
  { id: "acorn", name: "Oak", species: "acorn" },
  { id: "cactus", name: "Spike", species: "cactus" },
  { id: "peach", name: "Peach", species: "peach" },
  { id: "bunny", name: "Mochi", species: "bunny" },
  { id: "fox", name: "Ember", species: "fox" },
  { id: "cat", name: "Miso", species: "cat" },
  { id: "panda", name: "Bao", species: "panda" },
  { id: "bear", name: "Maple", species: "bear" },
  { id: "frog", name: "Hop", species: "frog" },
  { id: "axolotl", name: "Lumi", species: "axolotl" },
  { id: "duck", name: "Sunny", species: "duck" },
  { id: "turtle", name: "Moss", species: "turtle" },
  { id: "otter", name: "River", species: "otter" },
  { id: "bee", name: "Buzz", species: "bee" },
  { id: "ladybug", name: "Ruby", species: "ladybug" },
  { id: "butterfly", name: "Iris", species: "butterfly" },
  { id: "owl", name: "Hoot", species: "owl" },
  { id: "chick", name: "Peep", species: "chick" },
] as const;
export type CompanionId = (typeof companions)[number]["id"];
export function companionFor(id?: CompanionId) {
  return companions.find((c) => c.id === id) ?? companions[0];
}
