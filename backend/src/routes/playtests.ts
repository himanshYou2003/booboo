import { retentionRoutes } from "./retention";
import type { FastifyInstance } from "fastify";
import type { Db } from "mongodb";
import { z } from "zod";

const count = z.int().min(0).max(1_000_000);
const report = z
  .strictObject({
    age: z.enum(["0", "1", "7", "30"]),
    returns: z
      .array(z.union([z.literal(1), z.literal(7), z.literal(30)]))
      .max(3),
    firstLevel: z.boolean(),
    firstMeadow: z.boolean(),
    merge: count,
    slowFrame: count,
    worst: z.int().min(0).max(60000),
    challengeOpen: count,
    challengeComplete: count,
    invitedStart: count,
    garden: count,
    replay: count,
    rating: z.int().min(0).max(2).optional(),
  })
  .refine(
    (r) =>
      r.slowFrame <= r.merge &&
      r.invitedStart <= r.challengeOpen &&
      r.returns.every((d) => d <= Number(r.age)),
  );

// Aggregate at ingestion. Only four age groups per UTC week, no individual reports.
export function playtestRoutes(app: FastifyInstance, db: Db) {
  retentionRoutes(app, db);
  const totals = db.collection<{ _id: string; expires: Date }>("playtests");
  app.addHook("onReady", async () => {
    await totals.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  });
  app.post(
    "/v1/playtests",
    {
      bodyLimit: 1024,
      config: { rateLimit: { max: 10, timeWindow: "1 minute" } },
    },
    async (req, reply) => {
      const r = report.parse(req.body);
      const monday = new Date();
      monday.setUTCHours(0, 0, 0, 0);
      monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
      const week = monday.toISOString().slice(0, 10);
      const increments: Record<string, number> = {
        reports: 1,
        firstLevel: +r.firstLevel,
        firstMeadow: +r.firstMeadow,
        gardenVisits: r.garden,
        gardenDiscovery: +(r.garden > 0),
        replays: r.replay,
        merges: r.merge,
        slowResponses: r.slowFrame,
        opened: r.challengeOpen,
        completed: r.challengeComplete,
        beforeLevelOne: r.invitedStart,
        day1: +r.returns.includes(1),
        day7: +r.returns.includes(7),
        day30: +r.returns.includes(30),
        little: +(r.rating === 0),
        some: +(r.rating === 1),
        lots: +(r.rating === 2),
      };
      await totals.updateOne(
        { _id: week + "/" + r.age },
        {
          $setOnInsert: {
            expires: new Date(monday.getTime() + 13 * 7 * 86400000),
          },
          $inc: increments,
          $max: { worstMs: r.worst },
        },
        { upsert: true },
      );
      return reply.code(204).send();
    },
  );
}
