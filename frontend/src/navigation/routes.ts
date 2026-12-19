export const screens = [
  "home",
  "game",
  "profile",
  "signin",
  "signup",
  "ranking",
  "history",
  "stats",
  "explore",
  "classic",
  "daily",
  "trails",
  "masterpiece",
  "settings",
  "help",
  "backup",
  "win",
  "details",
  "postcard",
  "discoveries",
  "treasures",
  "collection",
  "files",
] as const;
export type Screen = (typeof screens)[number];
export type Go = (s: Screen) => void;
export type Routes = Record<Screen, undefined>;
