import type { Db } from "mongodb";
import { levels } from "./level";
import { players } from "./user";
import { sessions } from "./session";
import { wins } from "./win";

export * from "./level";
export * from "./progress";
export * from "./user";
export * from "./session";
export * from "./win";
export * from "./action";

export async function ensureIndexes(db: Db) {
  const player = players(db);
  await player.createIndex(
    { "account.email": 1 },
    { unique: true, sparse: true },
  );
  await player.createIndex(
    { "account.name": 1 },
    { unique: true, sparse: true },
  );
  await player.createIndex({ updatedAt: -1 });
  await sessions(db).createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await wins(db).createIndex({ user: 1, id: 1 }, { unique: true });
  await wins(db).createIndex({ user: 1, at: -1 });
  await levels(db).createIndex({ mode: 1, i: 1, target: 1 }, { unique: true });
}
