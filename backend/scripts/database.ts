import { MongoMemoryServer } from "mongodb-memory-server-core";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
export async function database(persist = false) {
  if (persist) mkdirSync(".data", { recursive: true });
  if (
    process.platform === "linux" &&
    !process.env.MONGOMS_DISTRO &&
    require("node:fs")
      .readFileSync("/etc/os-release", "utf8")
      .includes("ID=kali")
  )
    process.env.MONGOMS_DISTRO = "debian-12";
  return MongoMemoryServer.create({
    binary: {
      downloadDir: resolve(".cache"),
      version: process.env.MONGOMS_VERSION ?? "7.0.24",
    },
    instance: {
      ip: "127.0.0.1",
      launchTimeout: 60000,
      storageEngine: "wiredTiger",
      ...(persist
        ? { dbPath: resolve(".data"), port: 27017, portGeneration: false }
        : {}),
    },
  });
}
