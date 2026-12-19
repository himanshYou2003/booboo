import type { Db } from "mongodb";
import { z } from "zod";
import { userSchema } from "./user";

export const sessionSchema = z.strictObject({
  _id: z.string().regex(/^[a-f0-9]{64}$/),
  user: userSchema.shape._id,
  expires: z.date(),
});
export type Session = z.infer<typeof sessionSchema>;
export const sessions = (db: Db) => db.collection<Session>("sessions");
