import { FastifyInstance } from "fastify";

import { Db } from "mongodb";

import { levels, catalogQuery, levelQuery } from "../models";
import {
  meadows,
  daily,
  weekly,
  secret,
  campaign,
  trails,
  masterpiece,
  solver,
} from "../engine/domain";
import { resolve } from "../validators/progress";

export function catalogRoutes(app: FastifyInstance, db: Db) {
  app.get("/health", async () => {
    await db.command({ ping: 1 });
    return { ok: true };
  });
  app.get("/v1/catalog", async () => ({
    classic: campaign.length,
    masterpiece: masterpiece.length,
    trail: trails.length,
    daily: daily.length,
    weekly: weekly.length,
    secret: secret.length,
    endless: true,
    epoch: "2026-12-01",
    meadows,
  }));
  app.get("/v1/levels", async (req) => {
    const { mode, offset, limit } = catalogQuery.parse(req.query);
    const filter =
      mode === "masterpiece"
        ? { mode: "classic" as const, multiple: true }
        : { mode };
    const items = await levels(db)
      .find(filter)
      .sort({ i: 1, target: 1 })
      .skip(offset)
      .limit(limit)
      .toArray();
    return { offset, total: await levels(db).countDocuments(filter), items };
  });
  app.get("/v1/level", async (req) => {
    const { key } = levelQuery.parse(req.query);
    const p = resolve(key);
    return { ...p, shortest: solver(p.target)(p.board).cost };
  });
}
