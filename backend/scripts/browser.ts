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
      path: join(
        "../frontend/dist",
        new URL(r.request().url()).pathname.slice(1) || "index.html",
      ),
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
  const dock = (name: string) =>
    page
      .getByTestId("bottom-navigation")
      .getByRole("button", { name, exact: true })
      .tap();
  const home = (n: number) =>
    page
      .getByRole("button", {
        name: new RegExp("Level map, " + n + " of 1000 planted"),
      })
      .waitFor();
  const cell = (id: string) =>
    page.getByLabel(id + " merge", { exact: true }).tap();
  async function levelOne() {
    await page.getByTestId("play-puzzle").tap();
    await cell("C1");
    await page.getByText("Tap the center to gather all six.").waitFor();
    await cell("C3");
    await page.getByText("Play level 2", { exact: true }).waitFor();
  }
  async function guestProfile() {
    await dock("Profile");
    await page.getByText("Guest player", { exact: true }).waitFor();
    assert.equal(
      await page
        .getByText(/Game backup|Save files|Export save|Restore save/)
        .count(),
      0,
    );
  }
  try {
    await page.goto("http://127.0.0.1:4173");
    await home(0);
    await shot("home");
    await levelOne();
    await shot("win");
    await tap("Details");
    await tap("Postcard");
    await shot("card");
    const dl = page.waitForEvent("download");
    await tap("Save flower postcard");
    const bytes = readFileSync((await (await dl).path())!);
    assert.equal(bytes.readUInt32BE(16), 1080);
    assert.equal(bytes.readUInt32BE(20), 1350);
    await page.reload();
    await home(1);
    await guestProfile();
    await tap("Sign up");
    await shot("signup");
    await page.getByLabel("Your name", { exact: true }).fill("Test");
    await credentials();
    await tap("Sign up");
    await home(1);
    await dock("Community");
    await tap("Top 50");
    await page
      .getByLabel(/Rank 1, .*you, 1 level planted, 150 points/)
      .waitFor();
    await shot("rank");
    await tap("My score history");
    await page.getByText("C1 → C3", { exact: true }).waitFor();
    await dock("Profile");
    await tap("Sign out");
    await home(0);

    await levelOne();
    await tap("Play level 2");
    await cell("A3");
    await page.getByText("Moves 1", { exact: true }).waitFor();
    await cell("C3");
    await page.getByText("Play level 3", { exact: true }).waitFor();
    await guestProfile();
    await tap("Sign in");
    await credentials();
    await page.getByLabel("Password", { exact: true }).fill("wrong password");
    await tap("Sign in");
    await page.getByText("Email or password is incorrect.").waitFor();
    await credentials();
    // Simulate a failed account write after ownership has committed. Reload
    // must resume the pending transfer before mounting either player.
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith("bloom.save."))
          throw new Error("Simulated write failure");
        original.call(this, key, value);
      };
    });
    await tap("Sign in");
    await page
      .getByText("Reopen BLOOM to finish connecting your saved garden.")
      .waitFor();
    await page.reload();
    await home(2);
    await dock("Community");
    await tap("Top 50");
    await page
      .getByLabel(/Rank 1, .*you, 2 levels planted, 300 points/)
      .waitFor();
    await tap("My score history");
    await page.getByText("A3 → C3", { exact: true }).waitFor();
    assert.equal(await page.getByText("C1 → C3", { exact: true }).count(), 2);
    await page.reload();
    await home(2);
    await dock("Profile");
    await tap("Sign out");
    await home(0);
    await guestProfile();
    await tap("Sign in");
    await credentials();
    await tap("Sign in");
    await home(2);
    assert.equal(
      await client.db("browser").collection("wins").countDocuments(),
      3,
    );
    assert.deepEqual(errors, []);
    console.log(
      "Guest reload, signup, account merge, isolation, verified history, rank and postcard passed.",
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
