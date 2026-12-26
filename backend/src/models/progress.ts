import { companions } from "../../../frontend/src/content/companions";
import { z } from "zod";
import { campaign } from "../engine/domain";
import { cell, puzzleKey, puzzleSchema } from "./level";

export const flowerSeed = z.int().min(0).max(4294967295);
export const route = z.array(cell).max(10);
export const runSchema = z.strictObject({
  path: route,
  guided: z.boolean(),
  parents: z.array(flowerSeed).max(10).optional(),
});
export const bloomSchema = runSchema.extend({ seed: flowerSeed });
export const recordSchema = z.strictObject({
  best: z.int().positive().max(10),
  flowers: z.array(bloomSchema).min(1).max(5),
});
export const settingsSchema = z.strictObject({
  sound: z.boolean(),
  night: z.boolean(),
  pip: z.boolean(),
  companion: z.enum(companions.map(({ id }) => id)).optional(),
  vibrate: z.boolean(),
});
export const revision = z.int().nonnegative();
const unlockId = z.string().regex(/^[A-Za-z0-9_-]{1,48}$/);
const classicLevel = z.int().min(1).max(campaign.length);
const trophyGoal = z
  .strictObject({
    level: classicLevel,
    finish: cell,
    counts: z.array(z.int().min(2).max(24).multipleOf(2)).max(10),
    mask: z.int().min(1).max(0x1ffffff).optional(),
  })
  .refine((goal) => goal.mask !== undefined || goal.counts.length > 0);
const worldSchema = z
  .strictObject({
    season: z.int().min(0).max(7),
    weather: z.int().min(0).max(31),
    slots: z.array(flowerSeed).max(25),
    trophies: z
      .array(z.strictObject({ level: classicLevel, path: route.min(1) }))
      .max(5),
    trophyAlbum: z
      .array(z.string().regex(/^[1-9]\d{0,3}:[a-y]{1,10}$/))
      .max(12000),
    trophyGoals: z.array(trophyGoal).max(25),
    shareTrophies: z.boolean(),
    decor: z.array(flowerSeed).max(32),
    nickname: z
      .string()
      .max(20)
      .regex(/^[^\p{Cc}\p{Cf}]*$/u),
    accessory: z.int().min(0).max(31),
    stages: z.array(unlockId).max(512),
    rewards: z.array(unlockId).max(64),
    invitations: z
      .array(
        z.strictObject({
          token: z.string().regex(/^[0-9a-f]{48}$/),
          expires: z.int().positive(),
        }),
      )
      .max(64),
    shared: z
      .array(z.strictObject({ seed: flowerSeed, date: z.iso.datetime() }))
      .max(512),
    treasures: z.array(flowerSeed).max(256),
    dusk: z.boolean(),
    hybrids: z.array(flowerSeed).max(512),
    publicGarden: z.boolean(),
    peak: z.int().min(0).max(24),
    quests: z.array(unlockId).max(3),
    tempo: z.union([z.literal(200), z.literal(300), z.literal(450)]),
    duet: z.boolean(),
    soundtrack: z.array(z.array(cell).min(1).max(10)).max(8),
    species: z.array(z.int().min(0).max(63)).max(64),
    alternate: z.boolean(),
    unlocked: z.array(unlockId).max(256),
    boardTheme: unlockId,
    soundPack: unlockId,
    props: z.array(unlockId).max(32),
    marketAccessory: unlockId,
  })
  .partial();
export const saveSchema = settingsSchema.extend({
  version: z.literal(1),
  world: worldSchema.optional(),
  current: puzzleSchema,
  order: z
    .array(
      z
        .int()
        .min(0)
        .max(campaign.length - 1),
    )
    .max(campaign.length),
  records: z.record(puzzleKey, recordSchema),
  runs: z.record(puzzleKey, runSchema),
  crosses: z.array(flowerSeed).max(10000),
});
// Ignore client-supplied board geometry. The validator rebuilds it from the key.
export const uploadedSaveSchema = saveSchema.extend({
  current: z.object({ key: puzzleKey }),
});
export const createBackupSchema = z.strictObject({
  save: z.unknown().optional(),
});
export const replaceBackupSchema = z.strictObject({
  revision,
  save: z.unknown(),
});
export const deleteBackupSchema = z.strictObject({
  revision,
  confirm: z.literal("DELETE"),
});
