import { FastifyInstance } from "fastify";
import { Db } from "mongodb";

import {
  communityCache,
  wins,
  finishSchema,
  winSchema,
  historyQuery,
} from "../models";
import { reconstruct, won } from "../engine/domain";
import {
  Problem,
  requireValid,
  resolve,
  unlocked,
} from "../validators/progress";
import { score } from "../engine/domain";

import { member } from "../middleware/identity";
import {
  leaderboard,
  recordVerifiedWinScore,
} from "../repositories/leaderboard";
export function scoreRoutes(app: FastifyInstance, db: Db) {
  app.post("/v1/me/wins", async (req) => {
    const user = await member(db, req);
    const event = finishSchema.parse(req.body);
    const p = resolve(event.key);
    unlocked(user.save, p);
    let board = 0;
    try {
      board = reconstruct(p, event).board;
    } catch {
      throw new Problem(422, "Illegal route");
    }
    requireValid(won(board, p.target), "Finish the puzzle first");
    const win = winSchema.parse({
      ...event,
      user: user._id,
      title: p.title,
      score: score(p, event.path.length),
      at: new Date().toISOString(),
    });
    const result = await wins(db).findOneAndUpdate(
      { user: win.user, id: win.id },
      { $setOnInsert: win },
      { upsert: true, returnDocument: "after", includeResultMetadata: true },
    );
    const row = result.value!;
    if (!result.lastErrorObject?.updatedExisting) {
      await recordVerifiedWinScore(db, win.user, win.key, row.score);
      if (win.key.startsWith("daily/")) {
        await communityCache(db).deleteOne({
          _id: "daily:" + win.key.slice(6),
        });
      }
    }
    return { score: row.score };
  });
  app.get("/v1/me/history", async (req) => {
    const user = await member(db, req);
    const { page } = historyQuery.parse(req.query);
    const filter = { user: user._id };
    const maxHistory = 50;
    const offset = page * 20;
    const limit = Math.max(0, Math.min(20, maxHistory - offset));
    const items =
      limit > 0
        ? await wins(db)
            .find(filter, { projection: { _id: 0, user: 0 } })
            .sort({ at: -1, _id: -1 })
            .skip(offset)
            .limit(limit)
            .toArray()
        : [];
    const total = Math.min(maxHistory, await wins(db).countDocuments(filter));
    return { items, total };
  });
  app.get("/v1/leaderboard", async (req) => {
    const own = req.headers.authorization ? (await member(db, req))._id : null;
    return leaderboard(db, own);
  });
}
