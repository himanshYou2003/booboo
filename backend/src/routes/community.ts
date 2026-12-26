import type { FastifyInstance } from "fastify";
import type { Db } from "mongodb";
import { z } from "zod";
import { points, reconstruct, trophyFor, type Trophy } from "../engine/domain";
import { communityCache, players, wins } from "../models";
import { member } from "../middleware/identity";
import { resolve } from "../validators/progress";

const week = 7 * 86400000;
const monday = Date.UTC(1970, 0, 5);
export const eventStart = (now: number) =>
  monday + Math.floor((now - monday) / week) * week;

async function forest(db: Db, start: number) {
  const from = new Date(start).toISOString();
  const [past, current] = await Promise.all([
    wins(db)
      .aggregate<{ count: number }>([
        {
          $match: {
            at: { $gte: new Date(start - week).toISOString(), $lt: from },
          },
        },
        { $group: { _id: "$user" } },
        { $count: "count" },
      ])
      .next(),
    wins(db)
      .aggregate<{ flowers: number; contributors: number }>(
        [
          {
            $match: {
              at: { $gte: from, $lt: new Date(start + week).toISOString() },
            },
          },
          { $group: { _id: { user: "$user", puzzle: "$key" } } },
          { $group: { _id: "$_id.user", n: { $sum: 1 } } },
          {
            $group: {
              _id: null,
              contributors: { $sum: 1 },
              flowers: { $sum: "$n" },
            },
          },
        ],
        { allowDiskUse: true },
      )
      .next(),
  ]);
  return {
    start,
    goal: Math.max(1, past?.count ?? 0) * 4,
    flowers: current?.flowers ?? 0,
    contributors: current?.contributors ?? 0,
  };
}

async function dailySummary(db: Db, day: number) {
  const puzzle = resolve("daily/" + day);
  // Bound the response by the number of distinct routes through a single
  // eight-flower puzzle. A replay never increases the number of gardeners.
  const groups = await wins(db)
    .aggregate<{ _id: number[]; count: number }>(
      [
        { $match: { key: puzzle.key } },
        {
          $group: {
            _id: "$user",
            best: { $min: { moves: { $size: "$path" }, path: "$path" } },
          },
        },
        { $group: { _id: "$best.path", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ],
      { allowDiskUse: true },
    )
    .toArray();
  let players = 0,
    moves = 0;
  const distinct = new Map<number, number>();
  for (const { _id: path, count } of groups) {
    const { board, flowers } = reconstruct(puzzle, { path, guided: false });
    const seed = flowers[points(board)[0]];
    // Publish only a representative palette/species, never the player's
    // deterministic route seed, path, account or score history.
    const variety = (seed & 7) | (seed & 224);
    distinct.set(variety, (distinct.get(variety) ?? 0) + count);
    players += count;
    moves += path.length * count;
  }
  if (players < 3) return { waiting: true, minimum: 3 };
  return {
    players,
    average: players ? moves / players : null,
    varieties: distinct.size,
    examples: [...distinct]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([seed]) => seed),
  };
}

// Share in-flight queries in memory AND share short-lived anonymous totals
// across horizontally scaled API instances via MongoDB TTL cache.
// No personal contribution or public visibility decision is cached here.
function sharedMemo<T>(
  db: Db,
  prefix: string,
  ttlMs: number,
  read: (key: number) => Promise<T>,
  shouldShare: (value: T) => boolean = () => true,
) {
  const entries = new Map<number, { until: number; result: Promise<T> }>();
  const cache = communityCache(db);
  return (key: number) => {
    const old = entries.get(key);
    if (old && old.until > Date.now()) return old.result;
    if (entries.size >= 32) entries.delete(entries.keys().next().value!);
    const cacheId = prefix + ":" + key;
    const result = (async () => {
      const stored = await cache.findOne({
        _id: cacheId,
        expires: { $gt: new Date() },
      });
      if (stored) return stored.value as T;
      const computed = await read(key);
      if (shouldShare(computed)) {
        await cache
          .updateOne(
            { _id: cacheId },
            {
              $set: {
                value: computed,
                expires: new Date(Date.now() + ttlMs),
              },
            },
            { upsert: true },
          )
          .catch(() => undefined);
      }
      return computed;
    })().catch((error) => {
      entries.delete(key);
      throw error;
    });
    entries.set(key, { until: Date.now() + ttlMs, result });
    return result;
  };
}
export function communityRoutes(app: FastifyInstance, db: Db) {
  const totals = sharedMemo(db, "forest", 15000, (start) => forest(db, start));
  const daily = sharedMemo(
    db,
    "daily",
    15000,
    (day) => dailySummary(db, day),
    (value) => !("waiting" in value && value.waiting),
  );
  app.get("/v1/community", async (req) => {
    const account = req.headers.authorization ? await member(db, req) : null;
    const start = eventStart(Date.now());
    const [event, own] = await Promise.all([
      totals(start),
      account
        ? wins(db)
            .aggregate<{ count: number }>([
              {
                $match: {
                  user: account._id,
                  at: {
                    $gte: new Date(start).toISOString(),
                    $lt: new Date(start + week).toISOString(),
                  },
                },
              },
              { $group: { _id: "$key" } },
              { $count: "count" },
            ])
            .next()
        : null,
    ]);
    return { ...event, mine: own?.count ?? 0 };
  });
  app.get("/v1/community/daily", async (req) => {
    const { day } = z
      .strictObject({ day: z.coerce.number().int().min(0).max(4294967295) })
      .parse(req.query);
    return daily(day);
  });
  app.get("/v1/community/gardens", async (req) => {
    const { after, name, q } = z
      .strictObject({
        after: z.string().trim().min(1).max(50).optional(),
        name: z.string().trim().min(1).max(50).optional(),
        q: z.string().trim().min(1).max(50).optional(),
      })
      .parse(req.query);
    const escaped = q ? q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : undefined;
    const nameFilter = name
      ? name
      : escaped
        ? {
            $regex: escaped,
            $options: "i",
            ...(after ? { $gt: after } : {}),
          }
        : after
          ? { $gt: after }
          : { $exists: true };
    const rows = await players(db)
      .aggregate([
        {
          $match: {
            "save.world.publicGarden": true,
            "account.name": nameFilter,
          },
        },
        { $sort: { "account.name": 1 } },
        { $limit: 7 },
        {
          $project: {
            _id: 0,
            name: "$account.name",
            planted: { $size: "$save.order" },
            season: "$save.world.season",
            weather: "$save.world.weather",
            slots: { $slice: [{ $ifNull: ["$save.world.slots", []] }, 5] },
            proofs: {
              $cond: [
                { $eq: ["$save.world.shareTrophies", true] },
                { $slice: [{ $ifNull: ["$save.world.trophies", []] }, 5] },
                [],
              ],
            },
            decor: {
              $setIntersection: [
                { $ifNull: ["$save.world.decor", []] },
                [0, 1, 2, 3],
              ],
            },
            props: {
              $cond: [
                { $gt: [{ $size: { $ifNull: ["$save.world.props", []] } }, 0] },
                { $slice: [{ $ifNull: ["$save.world.props", []] }, 16] },
                "$$REMOVE",
              ],
            },
            companion: {
              $cond: [
                {
                  $and: [
                    { $ne: ["$save.pip", false] },
                    { $ne: [{ $ifNull: ["$save.companion", ""] }, ""] },
                    { $ne: ["$save.companion", "pip"] },
                  ],
                },
                "$save.companion",
                "$$REMOVE",
              ],
            },
            accessory: {
              $cond: [
                { $gt: [{ $ifNull: ["$save.world.accessory", 0] }, 0] },
                "$save.world.accessory",
                "$$REMOVE",
              ],
            },
            marketAccessory: {
              $cond: [
                { $ne: [{ $ifNull: ["$save.world.marketAccessory", ""] }, ""] },
                "$save.world.marketAccessory",
                "$$REMOVE",
              ],
            },
            stages: {
              $cond: [
                { $gt: [{ $size: { $ifNull: ["$save.world.stages", []] } }, 0] },
                { $slice: [{ $ifNull: ["$save.world.stages", []] }, 40] },
                "$$REMOVE",
              ],
            },
            rewards: {
              $cond: [
                { $gt: [{ $size: { $ifNull: ["$save.world.rewards", []] } }, 0] },
                { $slice: [{ $ifNull: ["$save.world.rewards", []] }, 16] },
                "$$REMOVE",
              ],
            },
            dusk: {
              $cond: [{ $eq: ["$save.world.dusk", true] }, true, "$$REMOVE"],
            },
            peak: {
              $cond: [{ $eq: ["$save.world.peak", 10] }, 10, "$$REMOVE"],
            },
          },
        },
      ])
      .toArray();
    const gardens = rows.slice(0, 6).map(({ proofs, ...garden }) => {
      const bySeed = new Map<number, Trophy>();
      for (const { level, path } of proofs) {
        const trophy = trophyFor(level, path);
        if (!trophy) continue;
        const { seed, finish, mask, counts, perfect } = trophy;
        bySeed.set(seed, { level, seed, finish, mask, counts, perfect });
      }
      // Return only displayed, opted-in summaries, in the same order as
      // their plots. Never serialize the source paths or private album.
      const trophies: Trophy[] = [];
      for (const seed of garden.slots) {
        const trophy = bySeed.get(seed);
        if (!trophy) continue;
        trophies.push(trophy);
        bySeed.delete(seed);
      }
      return trophies.length ? { ...garden, trophies } : garden;
    });
    return { gardens, more: rows.length > 6 };
  });
}
