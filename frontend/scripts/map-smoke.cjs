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
  const button = (s) =>
    page
      .getByLabel(s === "Level map" ? /^Level map(,|$)/ : s, { exact: true })
      .first();
  const tap = async (s) => button(s).tap();
  const expectLocked = async (n, current) => {
    await tap("Level " + n);
    await page
      .getByText(`Level ${n} is locked. Finish level ${current} first.`, {
        exact: true,
      })
      .waitFor();
    await button("Jump to level").waitFor();
  };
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
    await tap("Adventure");
    for (const [title, hint] of [
      ["Daily Seed", "Complete seven days to grow a Weekly Bloom."],
      ["Butterfly trails", "Leave one flower on the butterfly."],
      [
        "Masterpiece",
        "Find two solutions. A ring marks your first. Unlock more on the level map.",
      ],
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
    await expectLocked(2, 1);
    await tap("Dismiss lock message");
    await button("Dismiss lock message").waitFor({ state: "hidden" });
    await expectVisible(1);
    await tap("Level 1");
    await page.getByText("Level 1", { exact: true }).tap();
    await expectVisible(1);
    await page.getByTestId("top-bar").getByLabel("Back").tap();
    await page.getByText("Level 1", { exact: true }).waitFor();
    await page.getByTestId("top-bar").getByLabel("Back").tap();
    await expectVisible(1);
    await tap("Level 1");
    await tap("C1 merge");
    await page.getByText("Tap the center to gather all six.").waitFor();
    await tap("C3 merge");
    await page.getByText("Play level 2", { exact: true }).waitFor();
    await tap("Level map");
    await shot("won");
    await expectVisible(2);
    await button("Level 12").scrollIntoViewIfNeeded();
    await shot("scroll");
    await expectVisible(12);
    await tap("Jump to level");
    await shot("index");
    await tap("Next meadows");
    await page.getByText("Meadows 11–20", { exact: true }).waitFor();
    await tap("Previous meadows");
    await page.getByText("Meadows 1–10", { exact: true }).waitFor();
    await page.getByTestId("top-bar").getByLabel("Back").tap();
    await tap("Jump to level");
    await tap("Close map index");
    await jump(120);
    await shot("classic-120");
    await button("Level 121").scrollIntoViewIfNeeded();
    await wait(800);
    await expectVisible(121);
    await expectLocked(121, 2);
    await jump(1000);
    await shot("last");
    await tap("Jump to level");
    await page.getByText("Meadows 91–100", { exact: true }).waitFor();
    await page.getByText("Levels 991–1000", { exact: true }).waitFor();
    await tap("Endless");
    await wait(650);
    await expectVisible(1001);
    await expectLocked(1001, 2);
    await tap("Go to 2");
    await wait(750);
    await expectVisible(2);
    await tap("Level 2");
    await page.getByText("Level 2", { exact: true }).waitFor();
    await page.setViewportSize({ width: 360, height: 680 });
    await page.reload();
    await tap("Level map");
    await wait(750);
    await expectVisible(2);
    await jump(12345);
    await shot("far");
    assert((await page.locator('[aria-label^="Level "]').count()) < 130);
    await expectLocked(12345, 2);
    await jump(4294968296);
    await shot("last-endless");
    assert.equal(await button("Level 4294968297").count(), 0);
    await expectLocked(4294968296, 2);
    await wait(650);
    await page.reload();
    await tap("Level map");
    await wait(750);
    await expectVisible(2);
    await tap("Back");
    await tap("Profile");
    await page.getByText("My collection", { exact: true }).tap();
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
