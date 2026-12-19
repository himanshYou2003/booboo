import { FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import rate from "@fastify/rate-limit";

import { z } from "zod";

import { Problem } from "../validators/progress";

export function registerHttp(app: FastifyInstance, origins: string[]) {
  app.register(cors, {
    origin: origins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
  app.register(rate, { max: 180, timeWindow: "1 minute" });
  app.addHook("onSend", async (_req, reply, payload) => {
    reply.header("Cache-Control", "no-store");
    return payload;
  });
  app.setErrorHandler((err, _, reply) => {
    if (err instanceof Problem)
      return reply.code(err.status).send({ error: err.message });
    if (err instanceof z.ZodError)
      return reply.code(400).send({
        error: "Invalid request",
        field: err.issues[0]?.path.join("."),
      });
    const status = (err as { statusCode?: number }).statusCode;
    if (status && status >= 400 && status < 500)
      return reply.code(status).send({
        error: status === 429 ? "Too many requests" : "Invalid request",
      });
    console.error(
      "BLOOM request failed",
      err instanceof Error ? err.name : "unknown",
    );
    return reply.code(500).send({ error: "Database or server error" });
  });
}
