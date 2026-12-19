import fastify from "fastify";
import type { Db } from "mongodb";
import { bodyLimit } from "./config/environment";
import { registerHttp } from "./middleware/http";
import { accounts } from "./controllers/accounts";
import { playerRoutes } from "./routes/players";
import { catalogRoutes } from "./routes/catalog";
import { scoreRoutes } from "./controllers/scores";

export function api(db: Db, origins: string[] = []) {
  const app = fastify({ bodyLimit, logger: false });
  registerHttp(app, origins);
  accounts(app, db);
  catalogRoutes(app, db);
  scoreRoutes(app, db);
  playerRoutes(app, db);
  return app;
}
