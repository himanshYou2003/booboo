import { ensureIndexes, levels, levelSchema } from "../models";
import { MongoClient, Db } from "mongodb";
import {
  campaign,
  classic,
  daily,
  weekly,
  secret,
  trails,
  solver,
} from "../engine/domain";
const rows = [
  ...campaign.map((p) => ({
    mode: p.mode,
    i: p.i,
    board: p.board,
    multiple: classic[p.i].multiple,
    targets: classic[p.i].targets,
  })),
  ...trails.map((p) => ({
    mode: p.mode,
    i: p.i,
    board: p.board,
    target: p.target,
  })),
  ...Object.entries({ daily, weekly, secret }).flatMap(([mode, pool]) =>
    pool.map((board, i) => ({ mode, i, board })),
  ),
];
export async function seed(db: Db) {
  await ensureIndexes(db);
  const catalog = levels(db);

  const docs = rows.map((row) => {
    const target =
      "target" in row && typeof row.target === "number"
        ? row.target
        : undefined;
    const _id = [row.mode, row.i, target]
      .filter((v) => v !== undefined)
      .join("/");
    const shortest = solver(target)(row.board).cost;
    if (!Number.isFinite(shortest)) throw Error("Unsolvable layout " + _id);
    return levelSchema.parse({ ...row, _id, shortest });
  });
  await catalog.bulkWrite(
    docs.map((doc) => ({
      replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true },
    })),
    { ordered: false },
  );
  return docs.length;
}
export async function connect(uri: string) {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    ignoreUndefined: true,
  });
  try {
    await client.connect();
    const db = client.db();
    await seed(db);
    return { client, db };
  } catch (err) {
    await client.close();
    throw err;
  }
}
