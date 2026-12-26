import { ConfigError, loadSettings } from "./config/environment";
import { connect } from "./config/database";
import { api } from "./api";
async function main() {
  const { uri, host, port, origins, maxPoolSize, trustProxy } = loadSettings();
  const { client, db } = await connect(uri, false, maxPoolSize);
  const app = api(db, origins, { trustProxy });
  app.addHook("onClose", async () => client.close());
  try {
    const address = await app.listen({ host, port });
    console.log("BLOOM API listening at " + address);
  } catch (e) {
    await client.close();
    throw e;
  }
  const shutdown = async () => {
    await app.close();
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
main().catch((err) => {
  console.error(
    "BLOOM startup failed. Check MONGO_URI, catalog and port.",
    err instanceof ConfigError ? err.message : err.name,
  );
  process.exitCode = 1;
});
