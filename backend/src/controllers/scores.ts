import { FastifyInstance } from "fastify";
import { Db } from "mongodb";

import { wins, finishSchema, winSchema, historyQuery } from "../models";
import { reconstruct, won } from "../engine/domain";
import {
  Problem,
  requireValid,
  resolve,
  unlocked,
} from "../validators/progress";
import { score } from "../engine/domain";

import { member } from "../middleware/identity";
import { leaderboard } from "../repositories/leaderboard";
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
    const row = await wins(db).findOneAndUpdate(
      { user: win.user, id: win.id },
      { $setOnInsert: win },
      { upsert: true, returnDocument: "after" },
    );
    return { score: row!.score };
  });
  app.get("/v1/me/history", async (req) => {
    const user = await member(db, req);
    const { page } = historyQuery.parse(req.query);
    const filter = { user: user._id };
    const items = await wins(db)
      .find(filter, { projection: { _id: 0, user: 0 } })
      .sort({ at: -1, _id: -1 })
      .skip(page * 20)
      .limit(20)
      .toArray();
    return { items, total: await wins(db).countDocuments(filter) };
  });
  app.get("/v1/leaderboard", async (req) => {
    const own = req.headers.authorization ? (await member(db, req))._id : null;
    return leaderboard(db, own);
  });
}
