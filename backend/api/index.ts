import type { IncomingMessage, ServerResponse } from "node:http";
import type { FastifyInstance } from "fastify";
import { ConfigError, settings } from "../dist/backend/src/config/environment.js";
import { connect } from "../dist/backend/src/config/database.js";
import { api } from "../dist/backend/src/api.js";

let appPromise: Promise<FastifyInstance> | undefined;

async function getApp(): Promise<FastifyInstance> {
  if (!appPromise) {
    appPromise = (async () => {
      const { uri, origins } = settings({
        ...process.env,
        NODE_ENV: process.env.NODE_ENV || "production",
      });
      const { db } = await connect(uri);
      const app = api(db, origins);
      await app.ready();
      return app;
    })().catch((err) => {
      appPromise = undefined;
      throw err;
    });
  }
  return appPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  try {
    const app = await getApp();
    app.server.emit("request", req, res);
  } catch (err) {
    console.error(
      "BLOOM serverless request failed",
      err instanceof Error ? err.message : "unknown",
    );
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      const detail =
        err instanceof ConfigError
          ? err.message
          : err instanceof Error
            ? err.name
            : "unknown";
      res.end(JSON.stringify({ error: "Server initialization failed", detail }));
    }
  }
}
