import { createHash } from "node:crypto";
import type { FastifyInstance } from "fastify";
import type { Db } from "mongodb";
import { z } from "zod";

const dayMs = 86400000;
const milestones = [1, 7, 30];
const input = z.strictObject({ token: z.string().uuid() });
type Sample = { _id: string; cohort: number; visits: number[]; expires: Date };
const samples = (db: Db) => db.collection<Sample>("retention");
export function retentionRoutes(app: FastifyInstance, db: Db) {
  const table = samples(db);
  app.addHook("onReady", async () => {
    await table.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  });
  // The random installation credential never enters the URL or database.
  // Only an explicit enrolment creates a record. A late visit cannot undo deletion.
  for (const action of ["join", "visit", "erase"] as const) {
    app.post(
      "/v1/retention/" + action,
      {
        bodyLimit: 256,
        config: {
          rateLimit: {
            max: action === "join" ? 10 : 60,
            timeWindow: "1 minute",
          },
        },
      },
      async (req, reply) => {
        const { token } = input.parse(req.body);
        const _id = createHash("sha256").update(token).digest("hex");
        const today = Math.floor(Date.now() / dayMs);
        if (action === "erase") {
          await table.deleteOne({ _id });
          return reply.code(204).send();
        }
        if (action === "join") {
          const sample = await table.findOneAndUpdate(
            { _id },
            {
              $setOnInsert: {
                cohort: today,
                visits: [],
                expires: new Date((today + 91) * dayMs),
              },
            },
            { upsert: true, returnDocument: "after" },
          );
          return { cohort: sample!.cohort };
        }
        const row = await table.findOne({ _id, expires: { $gt: new Date() } });
        if (!row) return { expired: true };
        const age = today - row.cohort;
        if (milestones.includes(age))
          await table.updateOne({ _id }, { $addToSet: { visits: age } });
        return { day: today };
      },
    );
  }
}
export async function retentionReport(db: Db, now = new Date()) {
  const today = Math.floor(now.getTime() / dayMs);
  const rows = await samples(db)
    .aggregate<{ _id: number; n: number; d1: number; d7: number; d30: number }>(
      [
        { $match: { expires: { $gt: now } } },
        {
          $group: {
            _id: "$cohort",
            n: { $sum: 1 },
            ...Object.fromEntries(
              milestones.map((d) => [
                "d" + d,
                { $sum: { $cond: [{ $in: [d, "$visits"] }, 1, 0] } },
              ]),
            ),
          },
        },
        { $sort: { _id: 1 } },
      ],
    )
    .toArray();
  return rows.map((row) => {
    const rate = (d: number, count: number) =>
      today - row._id > d ? ((100 * count) / row.n).toFixed(1) + "%" : null;
    return {
      joinedUTC: new Date(row._id * dayMs).toISOString().slice(0, 10),
      installations: row.n,
      D1: rate(1, row.d1),
      D7: rate(7, row.d7),
      D30: rate(30, row.d30),
    };
  });
}
