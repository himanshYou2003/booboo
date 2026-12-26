import { config } from "dotenv";

export class ConfigError extends Error {}

export function settings(env: NodeJS.ProcessEnv) {
  const production = env.NODE_ENV === "production";
  const port = Number(env.PORT ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new ConfigError("PORT must be between 1 and 65535");
  const uri = env.MONGO_URI?.trim();
  if (!uri || !/^mongodb(?:\+srv)?:\/\/[^/?#]+/.test(uri))
    throw new ConfigError("Set MONGO_URI to a MongoDB connection string");
  if (
    production &&
    !/^mongodb(?:\+srv)?:\/\/[^/?#]+\/[^/?#]+(?:\?[^#]*)?$/.test(uri)
  )
    throw new ConfigError("Set MONGO_URI with a database name for production");
  const raw = env.WEB_ORIGINS?.trim();
  if (production && !raw)
    throw new ConfigError(
      "Set WEB_ORIGINS to HTTPS origins or none for native only",
    );
  const origins =
    !raw || raw === "none"
      ? []
      : raw.split(",").map((entry) => {
          try {
            const url = new URL(entry.trim());
            if (
              (url.protocol !== "https:" &&
                (production || url.protocol !== "http:")) ||
              url.username ||
              url.password ||
              url.pathname !== "/" ||
              url.search ||
              url.hash
            )
              throw new Error();
            return url.origin;
          } catch {
            throw new ConfigError(
              "Invalid WEB_ORIGINS. Use exact origins without paths. Production requires HTTPS.",
            );
          }
        });
  const maxPoolSize = Number(env.MONGO_MAX_POOL_SIZE ?? 100);
  if (!Number.isInteger(maxPoolSize) || maxPoolSize < 1 || maxPoolSize > 1000)
    throw new ConfigError("MONGO_MAX_POOL_SIZE must be between 1 and 1000");
  const trustProxy = env.TRUST_PROXY === "true" || env.TRUST_PROXY === "1";
  return {
    uri,
    port,
    origins,
    host: env.HOST?.trim() || (production ? "0.0.0.0" : "127.0.0.1"),
    maxPoolSize,
    trustProxy,
  };
}

export function loadSettings() {
  if (process.argv.includes("--production"))
    process.env.NODE_ENV = "production";
  const mode = process.env.NODE_ENV || "development";
  if (!["production", "development", "test"].includes(mode))
    throw new ConfigError("Unsupported NODE_ENV");
  config({ path: ".env." + mode, quiet: true });
  return settings(process.env);
}

export const bodyLimit = 2 * 1024 * 1024;
