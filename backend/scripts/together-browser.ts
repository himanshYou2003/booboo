import assert from "node:assert/strict";
import { join } from "node:path";
import {
  chromium,
  type Page,
} from "../../frontend/node_modules/playwright-core";
import { MongoClient } from "mongodb";
import { api } from "../src/api";
import { seed } from "../src/config/database";
import { database } from "./database";

const origin = "http://127.0.0.1:4173";
const server = "http://127.0.0.1:4000";
const load = (page: Page) =>
  page.evaluate(() => ({
    save: JSON.parse(localStorage.getItem("bloom.native.1") || "null"),
    journal: JSON.parse(localStorage.getItem("bloom.journal.guest") || "[]"),
  }));
const waitForGift = (page: Page) =>
  page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("bloom.native.1") || "null")?.world
        ?.shared?.length === 1,
  );
const cell = (page: Page, label: string) =>
  page.getByLabel(label + " merge", { exact: true }).tap();

async function main() {
  const db = await database();
  const client = await MongoClient.connect(db.getUri(), {
    ignoreUndefined: true,
  });
  const store = client.db("togetherBrowser");
  const app = api(store, [origin]);
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
  });
  const errors: string[] = [];
  try {
    await seed(store);
    const base = await app.listen({ host: "127.0.0.1", port: 0 });
    async function guest() {
      // Each new page has its own browser context, including independent guest storage.
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      });
      page.setDefaultTimeout(15000);
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(
        `Object.defineProperty(navigator, "share", {value: async ({url}) => sessionStorage.setItem("testInvite", url)});`,
      );
      await page.route("**/*", async (r) => {
        const url = new URL(r.request().url());
        if (url.origin === origin)
          return r.fulfill({
            path: join(
              "../frontend/dist",
              url.pathname.slice(1) || "index.html",
            ),
          });
        if (url.origin !== server) return r.abort();
        const response = await r.fetch({
          url: base + url.pathname + url.search,
          maxRedirects: 0,
        });
        return r.fulfill({ response });
      });
      await page.goto(origin);
      await page.getByTestId("play-puzzle").waitFor();
      return page;
    }
    const sender = await guest();
    await sender.getByTestId("play-puzzle").tap();
    await cell(sender, "C1");
    await sender.getByText("Tap the center to gather all six.").waitFor();
    await cell(sender, "C3");
    await sender.getByText("Together", { exact: true }).tap();
    await sender.getByText("Send a seed", { exact: true }).tap();
    await sender
      .waitForFunction(() => !!sessionStorage.getItem("testInvite"))
      .catch(async (e) => {
        console.error(errors, await sender.locator("body").innerText());
        throw e;
      });
    const url = new URL(
      await sender.evaluate(() => sessionStorage.getItem("testInvite")!),
    );
    assert.equal(url.origin, origin);
    assert.match(url.searchParams.get("invite") || "", /^[a-f0-9]{48}$/);
    await sender.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("bloom.native.1") || "null")?.world
          ?.invitations?.length === 1,
    );
    const sent = await load(sender);
    assert.ok(!url.href.includes(sent.save.world.invitations[0].token));
    await sender.goto("about:blank");
    const recipient = await guest();
    await recipient.goto(url.href);
    await cell(recipient, "C1");
    await recipient.getByText(/^1 move · Campaign/).waitFor();
    await cell(recipient, "C3");
    await recipient.getByText("Hybrid sent to your friend’s garden.").waitFor();
    await recipient.getByText("Play shared melody").waitFor();
    await waitForGift(recipient);
    await recipient.reload();
    await recipient.getByTestId("play-puzzle").waitFor();
    const received = await load(recipient);
    assert.deepEqual(received.save.order, []);
    assert.deepEqual(received.save.records, {});
    assert.deepEqual(received.save.runs, {});
    assert.deepEqual(received.journal, []);
    assert.equal(received.save.current.key, "classic/0");
    assert.equal(received.save.world.hybrids.length, 1);
    await sender.goto(origin);
    await waitForGift(sender);
    await sender.reload();
    await sender.getByTestId("play-puzzle").waitFor();
    const delivered = await load(sender);
    assert.deepEqual(delivered.save.world.shared, received.save.world.shared);
    assert.deepEqual(delivered.save.world.hybrids, received.save.world.hybrids);
    assert.deepEqual(delivered.save.records, sent.save.records);
    assert.deepEqual(delivered.journal, sent.journal);
    assert.equal(await store.collection("wins").countDocuments(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "Two guests received the same dated hybrid after reopening, without a return link or ranked practice.",
    );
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
