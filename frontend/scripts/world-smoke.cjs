const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright-core");

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  });
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 740 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const origin = "http://localhost/";
  // Exercise guest flows without contacting any game server.
  await context.route("**/*", (r) =>
    r.request().url().startsWith(origin)
      ? r.fulfill({
          path: path.join(
            "dist",
            new URL(r.request().url()).pathname.slice(1) || "index.html",
          ),
        })
      : r.abort(),
  );
  const button = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const tap = (name) => button(name).first().tap();
  const seen = (text) =>
    page
      .getByText(text, { exact: typeof text === "string" })
      .first()
      .waitFor();
  const dock = (name) =>
    page
      .getByTestId("bottom-navigation")
      .getByRole("button", { name, exact: true })
      .tap();
  const route = async (...steps) => {
    for (const cell of steps) await tap(new RegExp("^" + cell + " .*merge$"));
  };
  const snapshot = () =>
    page.evaluate(() => ({
      save: JSON.parse(localStorage.getItem("bloom.native.1")),
      journal: JSON.parse(localStorage.getItem("bloom.journal.guest") ?? "[]"),
    }));
  try {
    await page.goto(origin);
    await page.getByTestId("play-puzzle").waitFor();
    await page.screenshot({ path: "/tmp/bloom-home-new.png" });
    const dailyBox = await button(/^Daily Seed,/)
      .first()
      .boundingBox();
    const dockBox = await page.getByTestId("bottom-navigation").boundingBox();
    assert.ok(
      dailyBox && dockBox && dailyBox.y + dailyBox.height <= dockBox.y,
      "Daily button overlaps dock",
    );
    await button(/^Player scores\./).waitFor();
    await dock("My garden");
    await tap("Arrange");
    await seen("Solve a puzzle to grow your first flower.");
    await tap("Companion");
    await page.getByLabel("Companion nickname").fill("Mochi");
    await tap("Save");
    await seen("Mochi · Seedling");
    await tap("Scene");
    await tap("Rain");
    await tap("Lantern");
    await tap("Done");
    await dock("Adventure");
    await tap("Magic trails");
    await tap(/^Golden butterfly,/);
    await tap("Hint");
    await seen(/Merge at /);
    await route("B3");
    await tap("Undo");
    await route("B3", "D3", "E3", "E2", "C3");
    await seen(/Magic mastered!/);
    await tap("All trials");
    await tap("Seasons");
    await tap(/^Cherry Blossom, Stage 1/);
    await route("C3", "D3", "C3");
    await tap("Next stage");
    await route("B3", "C3", "B4", "C3");
    await seen(/Season motif unlocked!/);
    await dock("My garden");
    await tap("Scene");
    await tap("Cherry Blossom");
    await seen("Petal shower unlocked");
    await page.screenshot({ path: "/tmp/bloom-season.png" });
    await page.reload();
    await page.getByTestId("play-puzzle").waitFor();
    const { save } = await snapshot();
    assert.equal(save.world.nickname, "Mochi");
    assert.equal(save.world.weather, 1);
    assert.ok(save.world.decor.includes(0));
    assert.ok(save.world.stages.includes("season-0"));
    assert.deepEqual(save.order, []);
    console.log("Garden, companion, magic, season and guest reload passed.");
    await page.getByTestId("play-puzzle").tap();
    await route("C1");
    await seen("Moves 1");
    await route("C3");
    await seen("Play level 2");
    await dock("Adventure");
    await tap("Legendary Bloom");
    await route("C3");
    await seen("Five pairs, one tap!");
    await tap("See my garden");
    // Discovery is automatic. Transplanting it into the display is optional.
    await page.waitForFunction(() =>
      JSON.parse(
        localStorage.getItem("bloom.native.1"),
      ).world.treasures?.includes(0xb0000),
    );
    assert.ok(!(await snapshot()).save.world.slots?.includes(0xb0000));
    await page.screenshot({ path: "/tmp/bloom-garden.png" });
    await tap("Mochi found a hidden bloom!");
    await seen(/Mochi unearthed/);
    await tap("Field guide");
    await tap("Plant Meadow Daisy");
    await seen("Planted");
    await tap(/^Honey Cosmos, /);
    await tap("Reveal route");
    await seen(/reference blooms/);
    await tap("Rotate goals");
    await dock("My garden");
    await tap("Bloom Symphony");
    await tap("Clear");
    await tap("Add seasonal theme");
    await tap(/^Add Velvet Cosmos$/);
    await tap("Duet");
    await button("Stop").waitFor();
    await tap("Save tune");
    await seen("Saved");
    await dock("My garden");
    await tap("Play soundtrack");
    await tap("Stop soundtrack");
    await dock("Community");
    await tap("Bloom Together");
    await button("Send a seed").waitFor();
    const before = await snapshot();
    assert.deepEqual(before.save.world.rewards, ["swift"]);
    assert.equal(before.save.world.soundtrack.length, 2);
    assert.deepEqual(before.save.order, [0]);
    assert.equal(before.journal.length, 1);
    console.log("Quest, music, sharing entry and local score passed.");
    // Later Classic levels are normally locked. An invitation must only
    // unlock practice, keeping the campaign and pending rank queue intact.
    await page.goto(origin + "?puzzle=classic%2F23&seed=4089507228&moves=4");
    await seen("Level 24");
    await route("C2", "C3", "C4", "D3");
    await button("Send hybrid back").waitFor();
    await page.screenshot({ path: "/tmp/bloom-hybrid.png" });
    await tap("Plant hybrid");
    await tap("View my garden");
    await button("Scene").waitFor();
    await page.reload();
    await page.getByTestId("play-puzzle").waitFor();
    const after = await snapshot();
    assert.deepEqual(after.save.order, before.save.order);
    assert.deepEqual(after.save.current, before.save.current);
    assert.deepEqual(after.save.records, before.save.records);
    assert.deepEqual(after.journal, before.journal);
    assert.equal(after.save.world.hybrids.length, 1);
    assert.deepEqual(errors, []);
    console.log("Shared Classic 24, hybrid and campaign isolation passed.");
    await page.getByTestId("play-puzzle").tap();
    await route("A3", "C3");
    await tap("Cross your first two flowers");
    await button("Arrange").waitFor();
    const crossed = await snapshot();
    assert.equal(crossed.save.crosses.length, 1);
    assert.equal(crossed.save.world.slots[0], crossed.save.crosses[0]);
    await dock("Profile");
    await tap("Playtest diary");
    await tap("Enable on this device");
    await tap("Lots");
    const tab = await page.context().newPage();
    await tab.goto(origin);
    await tab
      .getByTestId("bottom-navigation")
      .getByRole("button", { name: "Profile", exact: true })
      .click();
    await tab.getByText("Playtest diary", { exact: true }).click();
    await tab.getByText("Clear and disable", { exact: true }).click();
    await button("Enable on this device").waitFor();
    await tab.close();
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("bloom.playtest.1")).enabled,
      ),
      false,
    );
    assert.deepEqual(errors, []);
    console.log("First hybrid and cross-tab diary opt-out passed.");
    await page.reload();
    await page.getByTestId("play-puzzle").tap();
    // Reach the first Legendary opening using real Classic wins.
    for (const [i, steps] of [
      ["C3"],
      ["E3", "C3", "B4"],
      ["A4", "C4", "D3", "D4", "D3"],
      ["C3", "D3", "C4"],
      ["B4", "C3"],
      ["B4", "C3"],
      ["C3", "D3", "C2", "C3", "D4"],
      ["D2", "B4", "C3"],
    ].entries()) {
      await route(...steps);
      await tap("Play level " + (i + 4));
    }
    await seen("★ Legendary Bloom");
    assert.equal(await button(/ merge$/).count(), 1);
    await page.screenshot({ path: "/tmp/bloom-legendary.png" });
    await tap("Skip bonus · Play level");
    await button("C2 merge").waitFor();
    assert.ok(!(await snapshot()).save.world.stages.includes("sun-10"));
    await page.reload();
    await page.getByTestId("play-puzzle").tap();
    await seen("★ Legendary Bloom");
    await route("B3");
    await seen("★ 1 collected");
    await seen("Moves 0");
    await page.waitForFunction(() =>
      JSON.parse(localStorage.getItem("bloom.native.1")).world.stages.includes(
        "sun-10",
      ),
    );
    await page.reload();
    await page.getByTestId("play-puzzle").tap();
    await route("C2", "B3", "C3", "C4");
    await seen("Play level 12");
    const victory = (await snapshot()).save;
    assert.equal(victory.records["classic/10"].best, 4);
    assert.equal(
      victory.world.stages.filter((id) => id === "sun-10").length,
      1,
    );
    assert.deepEqual(errors, []);
    console.log("Legendary opening, skip, free merge and persistence passed.");
  } catch (e) {
    console.error((await page.locator("body").innerText()).slice(0, 900));
    throw e;
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
