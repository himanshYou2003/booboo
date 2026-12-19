const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.setDefaultTimeout(45000);
  page.on("pageerror", (err) => {
    console.error(err.message);
    errors.push(err.message);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log(msg.text().slice(0, 180));
  });
  await page.route("http://localhost/**", (r) =>
    r.fulfill({
      path: path.join(
        "dist",
        new URL(r.request().url()).pathname.slice(1) || "index.html",
      ),
    }),
  );
  const wait = (ms) => page.waitForTimeout(ms);
  const shot = async (name) => {
    await wait(600);
    await page.screenshot({ path: "/tmp/map-" + name + ".png" });
    console.log(name, (await page.locator("body").innerText()).slice(0, 100));
  };
  const button = (s) => page.getByLabel(s, { exact: true }).first();
  const tap = async (s) => button(s).tap();
  const jump = async (n) => {
    await tap("Jump to level");
    await button("Level number").fill(String(n));
    await tap("Go");
    await wait(650);
    await expectVisible(n);
  };
  async function expectVisible(n) {
    const b = button("Level " + n);
    await b.waitFor();
    const rect = await b.boundingBox();
    assert(
      rect &&
        rect.y >= 65 &&
        rect.y + rect.height <= page.viewportSize().height + 1,
      n + " is outside the map " + JSON.stringify(rect),
    );
  }
  try {
    await page.goto("http://localhost/");
    await tap("Explore");
    for (const [title, hint] of [
      ["Daily Seed", "Complete seven days to grow a Weekly Bloom."],
      ["Butterfly trails", "Leave one flower on the butterfly."],
      ["Masterpiece", "Find two different solutions. A ring marks your first."],
    ]) {
      await tap(title);
      await page.getByText(hint, { exact: true }).waitFor();
      await tap("Back");
    }
    await tap("Profile");
    await tap("Settings");
    await tap("Field notes");
    await page.getByText("Pip’s field notes").waitFor();
    await tap("Home");
    await tap("Level map");
    await shot("start");
    await expectVisible(1);
    await tap("Level 1");
    await tap("C1 merge");
    await page.getByText("Tap the center to gather all six.").waitFor();
    await tap("C3 merge");
    await tap("Level map");
    await shot("won");
    await expectVisible(2);
    await page.mouse.move(195, 340);
    await page.mouse.wheel(0, -800);
    await shot("scroll");
    await expectVisible(12);
    await tap("Jump to level");
    await shot("index");
    await tap("Close map index");
    await jump(120);
    await shot("last");
    await page.mouse.wheel(0, -320);
    await wait(800);
    await expectVisible(121);
    await tap("Level 121");
    await page.getByText("Endless 1", { exact: true }).waitFor();
    await page.getByText("Level 121", { exact: true }).waitFor();
    await page.getByText("Endless 1", { exact: true }).tap();
    await wait(750);
    await expectVisible(121);
    await page.setViewportSize({ width: 360, height: 680 });
    await page.reload();
    await tap("Level map");
    await wait(750);
    await expectVisible(121);
    await jump(12345);
    await shot("far");
    assert((await page.locator('[aria-label^="Level "]').count()) < 130);
    await tap("Level 12345");
    await page.getByText("Endless 12225", { exact: true }).waitFor();
    await wait(650);
    await page.reload();
    await tap("Level map");
    await wait(750);
    await expectVisible(12345);
    await tap("Back");
    await tap("Garden");
    await tap("Discoveries");
    await page.getByText("Butterfly melodies", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log("Passed map tests");
  } catch (err) {
    await shot("failure");
    throw err;
  } finally {
    await browser.close();
  }
})();
