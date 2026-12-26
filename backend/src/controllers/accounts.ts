import { FastifyInstance } from "fastify";
import { Db, MongoServerError } from "mongodb";
import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  players,
  User,
  sessions,
  signInSchema,
  signUpSchema,
  sessionSchema,
  userSchema,
} from "../models";
import { initial, resumeUnlocked } from "../engine/domain";
import { Problem, validateSave } from "../validators/progress";

import { digest, random, hash } from "../utils/credentials";
import { bearer } from "../middleware/identity";
export function accounts(app: FastifyInstance, db: Db) {
  const limits = { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } };
  async function issue(user: User) {
    const token = random();
    await sessions(db).insertOne(
      sessionSchema.parse({
        _id: digest(token),
        user: user._id,
        expires: new Date(Date.now() + 30 * 86400000),
      }),
    );
    return {
      token,
      name: user.account.name,
      firstName: user.account.firstName,
      email: user.account.email,
      revision: user.revision,
      save: resumeUnlocked(user.save),
    };
  }
  app.post("/v1/auth/signup", limits, async (req, reply) => {
    const { email, password, firstName, save } = signUpSchema.parse(req.body);
    const salt = random(),
      passwordHash = (await hash(password, salt)).toString("hex");
    const id = randomBytes(5).toString("hex");
    const name =
      ["Iris", "Dahlia", "Lotus", "Cosmos", "Poppy", "Clover"][
        parseInt(id[0], 16) % 6
      ] +
      " " +
      id.slice(-6).toUpperCase();
    const user = userSchema.parse({
      _id: "user:" + random(),
      account: {
        email,
        salt,
        hash: passwordHash,
        name,
        ...(firstName === undefined ? {} : { firstName }),
      },
      save: save === undefined ? initial : validateSave(save),
      leaderboard: { total: 0, best: 0, levels: 0 },
      revision: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    try {
      await players(db).insertOne(user);
    } catch (e) {
      if (e instanceof MongoServerError && e.code === 11000)
        throw new Problem(409, "Email already registered. Try signing in.");
      throw e;
    }
    return reply.code(201).send(await issue(user));
  });
  app.post("/v1/auth/signin", limits, async (req) => {
    const { email, password } = signInSchema.parse(req.body);
    const player = await players(db).findOne({ "account.email": email });
    const user = player && "account" in player ? player : null;
    const given = await hash(password, user?.account.salt ?? random());
    if (!user || !timingSafeEqual(given, Buffer.from(user.account.hash, "hex")))
      throw new Problem(401, "Email or password is incorrect.");
    return issue(user);
  });
  app.post("/v1/auth/signout", async (req, reply) => {
    await sessions(db).deleteOne({ _id: bearer(req) });
    return reply.code(204).send();
  });
}
