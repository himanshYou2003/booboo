import { Db } from "mongodb";

import { players, wins } from "../models";

import { Standing } from "../engine/domain";

export async function leaderboard(db: Db, own: string | null) {
  // Reduce each puzzle to its highest verified finish before summing campaign points.
  const rows = await players(db)
    .aggregate<Standing & { mine: boolean }>([
      { $match: { "account.name": { $exists: true } } },
      { $project: { name: "$account.name" } },
      {
        $lookup: {
          from: wins(db).collectionName,
          localField: "_id",
          foreignField: "user",
          pipeline: [
            { $group: { _id: "$key", points: { $max: "$score" } } },
            {
              $project: {
                points: 1,
                classic: {
                  $regexMatch: { input: "$_id", regex: "^classic/" },
                },
              },
            },
            {
              $group: {
                _id: null,
                best: { $max: "$points" },
                total: { $sum: { $cond: ["$classic", "$points", 0] } },
                levels: { $sum: { $cond: ["$classic", 1, 0] } },
              },
            },
          ],
          as: "stats",
        },
      },
      {
        $set: {
          best: { $ifNull: [{ $first: "$stats.best" }, 0] },
          total: { $ifNull: [{ $first: "$stats.total" }, 0] },
          levels: { $ifNull: [{ $first: "$stats.levels" }, 0] },
          mine: { $eq: ["$_id", own] },
        },
      },
      {
        $set: {
          sortKey: { negative: { $multiply: ["$total", -1] }, name: "$name" },
        },
      },
      {
        $setWindowFields: {
          sortBy: { sortKey: 1 },
          output: { rank: { $documentNumber: {} } },
        },
      },
      { $match: { $or: [{ rank: { $lte: 50 } }, { mine: true }] } },
      { $sort: { rank: 1 } },
      { $project: { _id: 0, stats: 0, sortKey: 0 } },
    ])
    .toArray();
  return { top: rows.slice(0, 50), me: rows.find((r) => r.mine) ?? null };
}
