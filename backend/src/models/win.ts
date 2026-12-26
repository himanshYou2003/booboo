import type { Db } from "mongodb";
import { z } from "zod";
import { puzzleKey } from "./level";
import { route } from "./progress";
import { userSchema } from "./user";

export const finishSchema = z.strictObject({
  id: z.uuid(),
  key: puzzleKey,
  guided: z.boolean(),
  path: route.min(1),
});
export const winSchema = finishSchema.extend({
  user: userSchema.shape._id,
  title: z.string().min(1),
  score: z.int().positive(),
  at: z.iso.datetime(),
});
export const historyQuery = z.object({
  page: z.coerce.number().int().min(0).max(100000).default(0),
});
export type Win = z.infer<typeof winSchema>;
export const wins = (db: Db) => db.collection<Win>("wins");

export type BestScore = {
  _id: string;
  user: string;
  key: string;
  classic: boolean;
  score: number;
};
export const bestScores = (db: Db) => db.collection<BestScore>("bestScores");
