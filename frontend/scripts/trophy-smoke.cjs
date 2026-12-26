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
    const dist = process.env.TROPHY_DIST ?? "dist";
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
      await button(/Trophy garden/).waitFor();
    };
    page.on("close", () => {
      if (errors.length) console.error(errors);
    });
    await page.goto(origin);
    await page.getByTestId("play-puzzle").tap();
    await tap(/^C1 .*merge$/);
    await tap(/^C3 .*merge$/);
    await button("Plant this flower").waitFor();
    const shot = async (name) => {
      if (process.env.TROPHY_SHOTS)
        await page.screenshot({
          path: path.join(process.env.TROPHY_SHOTS, name + ".png"),
        });
    };
    if (process.env.TROPHY_SHOTS) await page.waitForTimeout(1800);
    await shot("win");
    await tap("Plant this flower");
    await button(/^Plant in Centre/).waitFor();
    await shot("album");
    assert(await button(/^Plant in Left/).isDisabled());
    await tap(/^Plant in Centre/);
    await tap("Undo arrangement");
    await tap(/^Plant in Centre/);
    await tap("Done");
    await page.reload();
    await garden();
    await tap(/^Inspect centre flower/);
    await tap("Sets");
    await seen("Level 1 · 1/5 discovered");
    await tap("Lv 42");
    await button("Save for level 42").first().tap();
    await tap("Goals");
    await button("Remove goal").waitFor();
    await page.reload();
    await garden();
    await tap(/Trophy garden/);
    await tap("Goals");
    await tap("Remove goal");
    await tap("Sets");
    await tap("Lv 1");
    await button("Grow this pattern").first().tap();
    await button(/^C1 .*merge$/).waitFor();
    await page.reload();
    await page
      .getByTestId("bottom-navigation")
      .getByRole("button", { name: "Community", exact: true })
      .tap();
    await tap(/^Visit Social/);
    await seen("Example · First garden");
    await tap("Grow this pattern");
    const routes = [
      ["C1", "C2", "C4", "C3"],
      ["C1", "A3", "E3", "C3"],
      ["C1", "A3", "B2", "E3", "D4", "C3"],
      ["C1", "A3", "E3", "D2", "B4", "C3"],
    ];
    for (const [index, route] of routes.entries()) {
      for (const cell of route) await tap(cell + " merge");
      await button("Plant this flower").waitFor();
      if (index < routes.length - 1) await tap("Play again");
    }
    await tap("Plant this flower");
    await tap("Sets");
    await seen("Level 1 · 5/5 discovered");
    await tap("Arrange Five Origins");
    await seen("Collection arranged");
    await shot("canopy");
    await tap("Done");
    await page.reload();
    await garden();
    await button(/Five Origins .*Trophy garden/).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Win, pin, undo, inspect, save locked goal, reload, remove, Social example, all five routes and persistent canopy passed.",
    );
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
