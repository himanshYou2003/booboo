const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright-core");

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  });
  try {
    const context = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 360, height: 740 },
    });
    const origin = "http://localhost/";
    const dist = process.env.STORY_DIST ?? "dist";
    await context.route("**/*", (route) => {
      const url = route.request().url();
      if (!url.startsWith(origin)) return route.abort();
      return route.fulfill({
        path: path.join(dist, new URL(url).pathname.slice(1) || "index.html"),
      });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const button = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const tap = (name) => button(name).tap();
    const seen = (text) =>
      page.getByText(text, { exact: true }).first().waitFor();
    const garden = async () => {
      await page.getByTestId("play-puzzle").waitFor();
      await page
        .getByTestId("bottom-navigation")
        .getByRole("button", { name: "My garden", exact: true })
        .tap();
      await button("Companion comics").waitFor();
    };
    const puzzleState = () =>
      page.evaluate(() => {
        const save = JSON.parse(localStorage.getItem("bloom.native.1") ?? "{}");
        return {
          current: save.current,
          order: save.order,
          records: save.records,
          unlocked: save.world?.unlocked,
          journal: localStorage.getItem("bloom.journal.guest"),
        };
      });
    await page.goto(origin);
    await garden();
    const before = await puzzleState();
    await tap("Companion comics");
    await seen("The Blue Thread");
    await tap(/^Pip · The Flower That Ran Away/);
    await seen("A very short family portrait");
    await tap("Text");
    await button("Comic").waitFor();
    await tap("Comic");
    await tap(/^Next chapter · Downhill all the way/);
    await tap(/^Next chapter · The door in the dirt/);
    await tap("Paint little footprints");
    const paint = "Cress puts one muddy foot on the wet paint. “Like that?”";
    await seen(paint);
    await tap("Hang a bell at each end");
    await seen(
      "Cress tests the first bell with her nose. All eleven sisters answer.",
    );
    assert.equal(await page.getByText(paint, { exact: true }).count(), 0);
    await tap(/^Next chapter · Everybody in it/);
    await tap("Finish story");
    const memory =
      "A daisy rings both bells. Pip answers with a spoon against his watering can.";
    await seen("GARDEN MEMORY");
    await seen(memory);
    await tap("Close reader");
    await button("Companion comics").waitFor();
    await page.reload();
    await garden();
    await seen(memory);
    await tap("Companion comics");
    await button(/^Pip · .*Finished$/).waitFor();
    await tap(/^Lumi · .*Free opening$/);
    await seen("The thing in the soup");
    assert.equal(await button(/^Next chapter/).count(), 0);
    await tap("Finish preview");
    await seen("A daughter made of weather");
    assert.ok(await button(/A daughter made of weather/).isDisabled());
    await tap("Close reader");
    await button("Companion comics").waitFor();
    assert.deepEqual(await puzzleState(), before);
    assert.deepEqual(errors, []);
    console.log(
      "Comic reading, changed choice, garden memory, reload, free preview and puzzle isolation passed.",
    );
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
