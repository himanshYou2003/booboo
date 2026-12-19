import type { Db } from "mongodb";
import { z } from "zod";

export const cell = z.int().min(0).max(24);
export const puzzleKey = z
  .string()
  .regex(
    /^(classic|daily|weekly|secret|trail|endless)\/(0|[1-9]\d{0,9})(\/(0|[1-9]\d?))?$/,
  );
const index = z.int().min(0).max(4294967295);
const board = z.int().positive().max(0x1ffffff);
const layouts = z.enum(["classic", "daily", "weekly", "secret", "trail"]);

// Dated and endless puzzles have stable play keys independent of the layout pool.
export const puzzleSchema = z
  .strictObject({
    key: puzzleKey,
    mode: layouts.or(z.literal("endless")),
    i: index,
    board,
    target: cell.optional(),
    title: z.string().min(1),
  })
  .transform((p) => ({ ...p, target: p.target }));

export const levelSchema = z
  .strictObject({
    _id: puzzleKey,
    mode: layouts,
    i: index,
    board,
    shortest: z.int().min(1).max(10),
    target: cell.optional(),
    multiple: z.boolean().optional(),
    targets: z.array(cell).optional(),
  })
  .refine(
    (row) =>
      row._id ===
        [row.mode, row.i, row.target]
          .filter((n) => n !== undefined)
          .join("/") &&
      (row.mode === "trail") === (row.target !== undefined) &&
      (row.mode === "classic"
        ? row.targets !== undefined && row.multiple !== undefined
        : row.targets === undefined && row.multiple === undefined),
    "Inconsistent level metadata",
  );

export type Level = z.infer<typeof levelSchema>;
export const levels = (db: Db) => db.collection<Level>("levels");
export const levelQuery = z.object({ key: puzzleKey });
export const catalogQuery = z.object({
  mode: layouts.or(z.literal("masterpiece")).default("classic"),
  offset: z.coerce.number().int().min(0).max(100000).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(40),
});
