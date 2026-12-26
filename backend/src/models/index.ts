import type { Db } from "mongodb";
import { levels } from "./level";
import { players } from "./user";
import { sessions } from "./session";
import { bestScores, wins } from "./win";

export * from "./level";
export * from "./progress";
export * from "./user";
export * from "./session";
export * from "./win";
export * from "./action";

export type CommunityCacheDoc = {
  _id: string;
  value: unknown;
  expires: Date;
};
export const communityCache = (db: Db) =>
  db.collection<CommunityCacheDoc>("communityCache");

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
  await player.createIndex(
    { "leaderboard.total": -1, "account.name": 1 },
    { partialFilterExpression: { "account.name": { $exists: true } } },
  );
  await sessions(db).createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await wins(db).createIndex({ user: 1, id: 1 }, { unique: true });
  await wins(db).createIndex({ user: 1, at: -1 });
  await wins(db).createIndex({ at: 1, user: 1, key: 1 });
  await wins(db).createIndex({ key: 1, user: 1 });
  await bestScores(db).createIndex({ user: 1, key: 1 }, { unique: true });
  await communityCache(db).createIndex(
    { expires: 1 },
    { expireAfterSeconds: 0 },
  );
  await player.createIndex(
    { "save.world.publicGarden": 1, "account.name": 1 },
    { partialFilterExpression: { "save.world.publicGarden": true } },
  );
  await levels(db).createIndex({ mode: 1, i: 1, target: 1 }, { unique: true });
}
