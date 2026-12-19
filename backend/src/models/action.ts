import { z } from "zod";
import { cell, puzzleKey } from "./level";
import { revision, settingsSchema } from "./progress";
export const action = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("open"), key: puzzleKey }),
  z.strictObject({ type: z.literal("move"), cell }),
  z.strictObject({ type: z.literal("undo") }),
  z.strictObject({ type: z.literal("restart") }),
  z.strictObject({ type: z.literal("hint"), stage: z.int().min(1).max(3) }),
  z.strictObject({
    type: z.literal("settings"),
    values: settingsSchema.partial(),
  }),
  z.strictObject({
    type: z.literal("cross"),
    first: z.int().nonnegative(),
    second: z.int().nonnegative(),
  }),
]);
export const commandSchema = z.strictObject({ revision, action });
export type Action = z.infer<typeof action>;
