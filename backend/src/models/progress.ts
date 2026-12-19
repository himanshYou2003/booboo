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
export const saveSchema = settingsSchema.extend({
  version: z.literal(1),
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
