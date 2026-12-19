import { FastifyRequest } from "fastify";

import { Db } from "mongodb";

import { players, Player, saveSchema } from "../models";
import { resumeUnlocked, Save } from "../engine/domain";
import { Problem } from "../validators/progress";

import { identity } from "../middleware/identity";
import { bodyLimit } from "../config/environment";
export function backupStore(db: Db) {
  const collection = players(db);
  async function read(req: FastifyRequest) {
    const player = await collection.findOne({ _id: await identity(db, req) });
    if (!player) throw new Problem(401, "Invalid player key");
    return { ...player, save: resumeUnlocked(player.save) };
  }
  function snapshot(p: Player) {
    return { revision: p.revision, save: p.save, updatedAt: p.updatedAt };
  }
  function check(p: Player, rev: number) {
    if (p.revision !== rev)
      throw new Problem(409, "Progress changed. Fetch the latest save.");
  }
  function checkSize(save: Save) {
    if (Buffer.byteLength(JSON.stringify(save)) > bodyLimit - 1024)
      throw new Problem(413, "Save exceeds size limit");
  }
  async function write(p: Player, save: Save) {
    save = saveSchema.parse(save);
    checkSize(save);
    const updatedAt = new Date();
    const result = await collection.updateOne(
      { _id: p._id, revision: p.revision },
      { $set: { save, updatedAt }, $inc: { revision: 1 } },
    );
    if (!result.matchedCount)
      throw new Problem(409, "Progress changed. Fetch the latest save.");
    return { revision: p.revision + 1, updatedAt };
  }
  return { read, write, check, checkSize, snapshot, collection };
}
