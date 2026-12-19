import { FastifyRequest } from "fastify";
import { Db } from "mongodb";

import { players, sessions } from "../models";

import { Problem } from "../validators/progress";

import { digest } from "../utils/credentials";
export function bearer(req: FastifyRequest) {
  const token = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(
    req.headers.authorization ?? "",
  )?.[1];
  if (!token) throw new Problem(401, "Sign in again");
  return digest(token);
}
export async function identity(db: Db, req: FastifyRequest) {
  const key = bearer(req);
  const session = await sessions(db).findOne({
    _id: key,
    expires: { $gt: new Date() },
  });
  return session?.user ?? key;
}
export async function member(db: Db, req: FastifyRequest) {
  const u = await players(db).findOne({ _id: await identity(db, req) });
  if (!u || !("account" in u)) throw new Problem(401, "Sign in again");
  return u;
}
