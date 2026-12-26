import { playtestRoutes } from "./routes/playtests";
import { togetherRoutes } from "./routes/together";
import { communityRoutes } from "./routes/community";
import fastify from "fastify";
import type { Db } from "mongodb";
import { bodyLimit } from "./config/environment";
import { registerHttp } from "./middleware/http";
import { accounts } from "./controllers/accounts";
import { playerRoutes } from "./routes/players";
import { catalogRoutes } from "./routes/catalog";
import { scoreRoutes } from "./controllers/scores";

export function api(
  db: Db,
  origins: string[] = [],
  options: { trustProxy?: boolean } = {},
) {
  const app = fastify({
    bodyLimit,
    logger: false,
    trustProxy: options.trustProxy ?? false,
  });
  registerHttp(app, origins);
  // Register endpoints only after CORS and the rate limiter have installed their hooks.
  app.register(async (routes) => {
    accounts(routes, db);
    catalogRoutes(routes, db);
    scoreRoutes(routes, db);
    playerRoutes(routes, db);
    communityRoutes(routes, db);
    togetherRoutes(routes, db);
    playtestRoutes(routes, db);
  });
  return app;
}
