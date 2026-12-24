import { loadSettings } from "./config/environment";
import { levels } from "./models";
import { connect } from "./config/database";
connect(loadSettings().uri, true)
  .then(async ({ client, db }) => {
    try {
      console.log("BLOOM layouts ready:", await levels(db).countDocuments());
    } finally {
      await client.close();
    }
  })
  .catch(() => {
    console.error("Seeding failed. Check MONGO_URI and database access.");
    process.exitCode = 1;
  });
