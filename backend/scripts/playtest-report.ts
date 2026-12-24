import { retentionReport } from "../src/routes/retention";
import { MongoClient } from "mongodb";
import { loadSettings } from "../src/config/environment";
async function main() {
  const client = await MongoClient.connect(loadSettings().uri);
  try {
    console.log(
      "Opt-in reports by submission week (UTC) and diary age in days. Age buckets start at 0, 1, 7 and 30. Counts represent reports, not unique users. Return counts include only days reached by that bucket.",
    );
    const rows = await client
      .db()
      .collection("playtests")
      .find({ expires: { $gt: new Date() } }, { projection: { expires: 0 } })
      .sort({ _id: 1 })
      .toArray();
    console.table(rows);
    console.log(
      "Opt-in installations by first consent day (UTC). Exact-day online returns. Null means the UTC observation day has not closed. Revoked installations are excluded.",
    );
    console.table(await retentionReport(client.db()));
  } finally {
    await client.close();
  }
}
main().catch(() => {
  console.error(
    "Could not read playtest totals. Check database settings and read permission.",
  );
  process.exitCode = 1;
});
