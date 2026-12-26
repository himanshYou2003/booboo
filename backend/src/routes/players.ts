import { FastifyInstance } from "fastify";

import { Db } from "mongodb";
import { randomBytes } from "node:crypto";

import {
  guestSchema,
  createBackupSchema,
  replaceBackupSchema,
  commandSchema,
  deleteBackupSchema,
} from "../models";
import { goals, initial, meadows } from "../engine/domain";
import { Problem, validateSave } from "../validators/progress";
import { apply } from "../services/actions";
import { digest } from "../utils/credentials";
import { backupStore } from "../repositories/backups";
export function playerRoutes(app: FastifyInstance, db: Db) {
  const { read, write, check, checkSize, snapshot, collection } =
    backupStore(db);
  app.post(
    "/v1/players",
    { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
    async (req, reply) => {
      const { save: raw } = createBackupSchema.parse(req.body ?? {});
      const save = raw === undefined ? initial : validateSave(raw);
      checkSize(save);
      const token = randomBytes(32).toString("base64url");
      const player = guestSchema.parse({
        _id: digest(token),
        save,
        revision: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await collection.insertOne(player);
      return reply.code(201).send({ token, ...snapshot(player) });
    },
  );
  app.get("/v1/me", async (req) => snapshot(await read(req)));
  app.get("/v1/me/garden", async (req) => {
    const { save: s } = await read(req);
    const plants = s.order.map((i) => ({
      level: i + 1,
      ...s.records["classic/" + i],
    }));
    return {
      plants,
      crosses: s.crosses,
      hybrids: Object.entries(s.records)
        .filter(([key]) => /^(secret|weekly)\//.test(key))
        .map(([key, value]) => ({ key, ...value })),
      discoveries: goals.map(([count]) => count).filter(
        (n) => plants.length >= n,
      ),
      meadows: meadows.slice(0, Math.max(1, Math.ceil(plants.length / 10))),
    };
  });
  app.put("/v1/me", async (req) => {
    const p = await read(req);
    const body = replaceBackupSchema.parse(req.body);
    check(p, body.revision);
    return write(p, validateSave(body.save, p.save));
  });
  app.post("/v1/me/actions", async (req) => {
    const p = await read(req);
    const body = commandSchema.parse(req.body);
    check(p, body.revision);
    const result = apply(p.save, body.action);
    return { ...result, ...(await write(p, result.save)) };
  });
  app.delete("/v1/me", async (req, reply) => {
    const p = await read(req);
    const body = deleteBackupSchema.parse(req.body);
    if (p._id.startsWith("user:")) throw new Problem(403, "Guest backups only");
    const deleted = await collection.deleteOne({
      _id: p._id,
      revision: body.revision,
    });
    if (!deleted.deletedCount) throw new Problem(409, "Progress changed");
    return reply.code(204).send();
  });
}
