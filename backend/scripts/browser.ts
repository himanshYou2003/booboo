import { chromium } from "../../frontend/node_modules/playwright-core";
import { api } from "../src/api";
import { database } from "./database";
import { MongoClient } from "mongodb";
import { seed } from "../src/config/database";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readFileSync } from "node:fs";

async function main() {
  const db = await database();
  const client = await MongoClient.connect(db.getUri(), {
    ignoreUndefined: true,
  });
  const app = api(client.db("browser"), ["http://127.0.0.1:4173"]);
  await seed(client.db("browser"));
  const base = await app.listen({ host: "127.0.0.1", port: 0 });
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    acceptDownloads: true,
  });
  const errors: string[] = [];
  page.setDefaultTimeout(45000);
  // Serve the local preview in memory and isolate all requests from real accounts.
  await page.route("http://127.0.0.1:4173/**", (r) =>
    r.fulfill({
      path: join("../frontend/dist", new URL(r.request().url()).pathname.slice(1) || "index.html"),
    }),
  );
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await page.route("http://127.0.0.1:4000/**", async (r) => {
    const response = await r.fetch({
      url: r.request().url().replace("http://127.0.0.1:4000", base),
    });
    await r.fulfill({ response });
  });
  const tap = async (s: string) =>
    page.getByText(s, { exact: true }).first().tap();
  const shot = async (s: string) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: "/tmp/ui-" + s + ".png" });
  };
  async function credentials() {
    await page.getByLabel("Email", { exact: true }).fill("test@example.org");
    await page.getByLabel("Password", { exact: true }).fill("garden days");
  }
  try {
    await page.goto("http://127.0.0.1:4173");
    await page.getByLabel("Continue playing").waitFor();
    await shot("home");
    await tap("Profile");
    await tap("Sign up");
    await shot("signup");
    await credentials();
    await tap("Sign up");
    await page.getByLabel("Continue playing").tap();
    await page.locator('[aria-label="C1 merge"]').tap();
    await page.getByText("Tap the center to gather all six.").waitFor();
    await page.locator('[aria-label="C3 merge"]').tap();
    await page.getByText("Score recorded").waitFor();
    await shot("win");
    await tap("Details");
    await tap("Postcard");
    await shot("card");
    const dl = page.waitForEvent("download");
    await tap("Save flower postcard");
    const bytes = readFileSync((await (await dl).path())!);
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1350);
    await tap("Back");
    await tap("Top 50");
    await page.getByText("#1", { exact: true }).waitFor();
    await shot("rank");
    await tap("My score history");
    await page.getByText("C1 → C3", { exact: true }).waitFor();
    await tap("Profile");
    await tap("Sign out");
    await tap("Sign in");
    await credentials();
    await tap("Sign in");
    await page.getByText("1 of 120 Classic flowers planted").waitFor();
    await tap("Profile");
    await tap("Game backup");
    await tap("Save files");
    const file = page.waitForEvent("download");
    await tap("Export save");
    const saved = await (await file).path();
    const pick = page.waitForEvent("filechooser");
    await tap("Restore save");
    await (await pick).setFiles(saved!);
    await tap("Confirm restore");
    await page.getByText("1 of 120 Classic flowers planted").waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Account, win sync, rank, history, postcard, sign-in and JSON restore passed.",
    );
  } catch (e) {
    await shot("failure");
    console.error((await page.locator("body").innerText()).slice(0, 550));
    throw e;
  } finally {
    await browser.close();
    await app.close();
    await client.close();
    await db.stop();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
