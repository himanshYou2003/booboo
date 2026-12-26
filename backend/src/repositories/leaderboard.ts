import { Db } from "mongodb";

import { bestScores, players, wins } from "../models";

import { Standing } from "../engine/domain";

export async function recordVerifiedWinScore(
  db: Db,
  userId: string,
  key: string,
  score: number,
) {
  const classic = key.startsWith("classic/");
  const id = userId + ":" + key;
  const previous = await bestScores(db).findOneAndUpdate(
    { _id: id },
    {
      $setOnInsert: { user: userId, key, classic },
      $max: { score },
    },
    { upsert: true, returnDocument: "before" },
  );
  const delta = classic ? (previous ? Math.max(0, score - previous.score) : score) : 0;
  const levelsDelta = classic && !previous ? 1 : 0;
  if (!previous || score > previous.score) {
    await players(db).updateOne(
      { _id: userId },
      {
        $inc: {
          "leaderboard.total": delta,
          "leaderboard.levels": levelsDelta,
        },
        $max: { "leaderboard.best": score },
      },
    );
  }
}

export async function backfillMissingLeaderboard(db: Db) {
  const col = players(db);
  for (;;) {
    const missing = await col
      .find(
        { "account.name": { $exists: true }, leaderboard: { $exists: false } },
        { projection: { _id: 1 } },
      )
      .limit(500)
      .toArray();
    if (!missing.length) return;
    const ids = missing.map((doc) => doc._id);
    const stats = await wins(db)
      .aggregate<{
        _id: string;
        best: number;
        total: number;
        levels: number;
      }>([
        { $match: { user: { $in: ids } } },
        {
          $group: {
            _id: { user: "$user", key: "$key" },
            points: { $max: "$score" },
          },
        },
        {
          $project: {
            user: "$_id.user",
            points: 1,
            classic: {
              $regexMatch: { input: "$_id.key", regex: "^classic/" },
            },
          },
        },
        {
          $group: {
            _id: "$user",
            best: { $max: "$points" },
            total: { $sum: { $cond: ["$classic", "$points", 0] } },
            levels: { $sum: { $cond: ["$classic", 1, 0] } },
          },
        },
      ])
      .toArray();
    const byUser = new Map(stats.map((row) => [row._id, row]));
    await col.bulkWrite(
      ids.map((_id) => {
        const row = byUser.get(_id);
        return {
          updateOne: {
            filter: { _id, leaderboard: { $exists: false } },
            update: {
              $set: {
                leaderboard: {
                  total: row?.total ?? 0,
                  best: row?.best ?? 0,
                  levels: row?.levels ?? 0,
                },
              },
            },
          },
        };
      }),
      { ordered: false },
    );
    if (missing.length < 500) return;
  }
}

export async function leaderboard(db: Db, own: string | null) {
  await backfillMissingLeaderboard(db);
  const col = players(db);
  const topDocs = await col
    .find(
      { "account.name": { $exists: true } },
      { projection: { _id: 1, "account.name": 1, leaderboard: 1 } },
    )
    .sort({ "leaderboard.total": -1, "account.name": 1 })
    .limit(50)
    .toArray();
  const top: (Standing & { mine: boolean })[] = topDocs.map((doc, index) => {
    const account = "account" in doc ? doc.account : undefined;
    const stats = "leaderboard" in doc ? doc.leaderboard : undefined;
    return {
      name: account?.name ?? "",
      total: stats?.total ?? 0,
      best: stats?.best ?? 0,
      levels: stats?.levels ?? 0,
      rank: index + 1,
      mine: doc._id === own,
    };
  });
  let me = top.find((r) => r.mine) ?? null;
  if (own && !me) {
    const doc = await col.findOne(
      { _id: own, "account.name": { $exists: true } },
      { projection: { _id: 1, "account.name": 1, leaderboard: 1 } },
    );
    if (doc && "account" in doc) {
      const total = doc.leaderboard?.total ?? 0;
      const name = doc.account.name;
      const ahead = await col.countDocuments({
        "account.name": { $exists: true },
        $or: [
          { "leaderboard.total": { $gt: total } },
          { "leaderboard.total": total, "account.name": { $lt: name } },
        ],
      });
      me = {
        name,
        total,
        best: doc.leaderboard?.best ?? 0,
        levels: doc.leaderboard?.levels ?? 0,
        rank: ahead + 1,
        mine: true,
      };
    }
  }
  return { top, me };
}
