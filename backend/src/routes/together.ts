import { createHash, randomBytes } from "node:crypto";
import type { FastifyInstance } from "fastify";
import type { Db } from "mongodb";
import { z } from "zod";
import { reconstruct, won, points } from "../engine/domain";
import { route, flowerSeed } from "../models/progress";
import { puzzleKey } from "../models/level";
import { Problem, resolve, requireValid } from "../validators/progress";
import {
  giftDay,
  hybrid,
  type Gift,
} from "../../../frontend/src/features/together/rewards";

const token = z.string().regex(/^[0-9a-f]{48}$/);
const proof = z.strictObject({
  key: puzzleKey,
  path: route.min(1),
  seed: flowerSeed,
});
type Invite = {
  _id: string;
  owner: string;
  key: string;
  seed: number;
  expires: Date;
  gifts: Gift[];
};
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

function verify({ key, path, seed }: z.infer<typeof proof>) {
  requireValid(/^(classic|daily|trail)\//.test(key));
  const p = resolve(key);
  let result;
  try {
    result = reconstruct(p, { path, guided: false });
  } catch {
    throw new Problem(422, "Illegal move");
  }
  requireValid(
    won(result.board, p.target) &&
      result.flowers[points(result.board)[0]] === seed,
    "Invalid finish",
  );
}

export function togetherRoutes(app: FastifyInstance, db: Db) {
  const invites = db.collection<Invite>("together");
  app.addHook("onReady", async () => {
    await invites.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
    await invites.createIndex({ owner: 1 }, { unique: true });
  });
  const options = {
    bodyLimit: 8192,
    config: { rateLimit: { max: 30, timeWindow: "1 minute" } },
  };
  app.post("/v1/together/invite", options, async (req) => {
    const data = proof.parse(req.body);
    verify(data);
    // The challenge can be public. Only the creator gets the private receipt.
    const id = randomBytes(24).toString("hex"),
      secret = randomBytes(24).toString("hex");
    const expires = new Date(Date.now() + 30 * 86400000);
    await invites.insertOne({
      _id: id,
      owner: digest(secret),
      expires,
      key: data.key,
      seed: data.seed,
      gifts: [],
    });
    return { id, token: secret, expires: expires.getTime() };
  });
  app.post("/v1/together/finish", options, async (req) => {
    const data = proof
      .extend({ id: token, parent: flowerSeed })
      .parse(req.body);
    verify(data);
    const gift = {
      seed: hybrid(data.parent, data.seed),
      date: giftDay(),
    };
    const active = {
      _id: data.id,
      key: data.key,
      seed: data.parent,
      expires: { $gt: new Date() },
    };
    // Atomic deduplication also handles concurrent retries and full links.
    await invites.updateOne(
      {
        ...active,
        "gifts.seed": { $ne: gift.seed },
        "gifts.15": { $exists: false },
      },
      { $push: { gifts: gift } },
    );
    const stored = await invites.findOne(active);
    const match = stored?.gifts.find((g) => g.seed === gift.seed);
    if (!match) throw new Problem(409, "Link expired or full");
    return match;
  });
  app.post("/v1/together/inbox", options, async (req) => {
    const { tokens } = z
      .strictObject({ tokens: z.array(token).min(1).max(64) })
      .parse(req.body);
    const rows = await invites
      .find({
        owner: { $in: tokens.map(digest) },
        expires: { $gt: new Date() },
      })
      .project<Pick<Invite, "gifts">>({ _id: 0, gifts: 1 })
      .toArray();
    return rows.flatMap((row) => row.gifts);
  });
}
