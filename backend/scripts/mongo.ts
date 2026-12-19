import { database } from "./database";
database(true)
  .then((db) => {
    console.log("Local MongoDB ready on " + db.getUri("bloom"));
    const stop = async () => {
      await db.stop({ doCleanup: false });
      process.exit();
    };
    process.once("SIGINT", stop);
    process.once("SIGTERM", stop);
  })
  .catch(() => {
    process.exitCode = 1;
  });
