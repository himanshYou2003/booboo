import type { Db } from "mongodb";
import { z } from "zod";
import { normalizePlayerName } from "../../../frontend/src/content/playerName";
import { revision, saveSchema } from "./progress";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const firstName = z
  .string()
  .transform(normalizePlayerName)
  .pipe(z.string())
  .optional();
export const signInSchema = z.strictObject({
  email,
  password: z.string().min(8).max(128),
});
export const signUpSchema = signInSchema.extend({
  firstName,
  save: z.unknown().optional(),
});

// Credentials supplied at login never become part of a stored account.
export const accountSchema = z.strictObject({
  email,
  firstName,
  name: z.string().min(1),
  salt: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  hash: z.string().regex(/^[a-f0-9]{128}$/),
});
const base = z.strictObject({
  revision,
  save: saveSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});
export const guestSchema = base.extend({
  _id: z.string().regex(/^[a-f0-9]{64}$/),
});
export const leaderboardStatsSchema = z.strictObject({
  total: z.int().nonnegative(),
  best: z.int().nonnegative(),
  levels: z.int().nonnegative(),
});
export const userSchema = base.extend({
  _id: z.string().regex(/^user:[A-Za-z0-9_-]{43}$/),
  account: accountSchema,
  leaderboard: leaderboardStatsSchema.optional(),
});
export type User = z.infer<typeof userSchema>;
export type Player = User | z.infer<typeof guestSchema>;
export const players = (db: Db) => db.collection<Player>("players");
