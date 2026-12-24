const { chromium } = require("playwright-core");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const failures = [];
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    page.setDefaultTimeout(12000);
    page.on("pageerror", (err) => failures.push(err.message));
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 200));
    });
    await page.route("http://localhost/**", (r) =>
      r.fulfill({
        path: path.join(
          "dist",
          new URL(r.request().url()).pathname.slice(1) || "index.html",
        ),
      }),
    );
    const wait = (ms) => page.waitForTimeout(ms),
      shot = async (n) => {
        await wait(200);
        await page.screenshot({ path: "/tmp/bloom" + n + ".png" });
        console.log((await page.locator("body").innerText()).slice(0, 220));
      };
    const tap = async (s) => {
      await page.getByText(s, { exact: true }).first().tap();
    };
    const cell = async (s) => {
      await page
        .locator('[aria-label^="' + s + ' "]')
        .first()
        .tap();
    };
    await page.clock.install({ time: new Date("2026-12-20T12:00:00Z") });
    await page.goto("http://localhost/");
    const dock = page.getByTestId("bottom-navigation");
    const activeSection = (name) =>
      dock.getByRole("button", { name, exact: true, pressed: true }).waitFor();
    await activeSection("Home");
    // Sample painted frames only after startup. A route reset must never
    // remove the entire game shell, even for one animation frame.
    const trackFrames = () =>
      page.evaluate(() => {
        window.blankFrames = 0;
        const sample = () => {
          if (
            !document
              .querySelector('[data-testid="active-screen"]')
              ?.getBoundingClientRect().height
          )
            window.blankFrames++;
          requestAnimationFrame(sample);
        };
        sample();
      });
    const checkFrames = async () => {
      const blank = await page.evaluate(() => window.blankFrames);
      if (blank) throw Error(`Missing game shell for ${blank} frames`);
    };
    await trackFrames();
    const topBar = page.getByTestId("top-bar");
    await topBar.waitFor({ state: "hidden" });
    await page.getByTestId("play-puzzle").tap();
    await activeSection("Adventure");
    await topBar.getByRole("button", { name: "Field notes" }).tap();
    await page.getByText("Pip’s field notes").waitFor();
    await page.getByLabel("Merge flowers", { exact: true }).tap();
    await page.getByLabel("Try again", { exact: true }).tap();
    await page.getByLabel("Merge flowers", { exact: true }).waitFor();
    await topBar.getByRole("button", { name: "Back" }).tap();
    await shot(1);
    const center = await page.locator('[aria-label^="C3 "]').elementHandle();
    await cell("C1");
    await page.getByText("Moves 1", { exact: true }).waitFor();
    if (!(await center.evaluate((node) => node.isConnected)))
      throw Error("A merge remounted an unaffected board cell");
    await checkFrames();
    await shot(2);
    await page.reload();
    await activeSection("Home");
    await trackFrames();
    await page.getByTestId("play-puzzle").tap();
    await cell("C3");
    await shot(3);
    await page.getByText("Dawn meadow · 1/10 gold ›", { exact: true }).tap();
    await page.getByText("Meadow mastery · 1/10 gold").waitFor();
    await dock.getByRole("button", { name: "Home" }).tap();
    await tap("Daily Seed");
    await page.getByLabel("Earlier week").tap();
    await page.getByLabel("Earlier week").tap();
    await page.getByLabel(/^1 Dec 2026, Ready/).tap();
    for (const c of ["D3", "D5", "D4"]) await cell(c);
    await page.getByText("1/7 planted · Weekly Bloom").waitFor();
    await tap("Daily Seed");
    await page.getByText("Week 1", { exact: true }).waitFor();
    await page.getByLabel(/^1 Dec 2026, Perfect/).waitFor();
    await tap("Today");
    await page.getByText("Week 3", { exact: true }).waitFor();
    await dock.getByRole("button", { name: "Adventure", exact: true }).tap();
    await tap("Level map");
    await activeSection("Adventure");
    await shot(4);
    await page.getByLabel("Level 2", { exact: true }).tap();
    await cell("B3");
    await tap("Hint");
    await shot(5);
    await tap("Undo");
    await cell("A3");
    await cell("C3");
    await tap("Play level 3");
    await cell("C3");
    await tap("Play level 4");
    for (const c of ["E3", "C3", "B4"]) await cell(c);
    await tap("Play level 5");
    for (const c of ["A4", "C4", "D3", "D4", "D3"]) await cell(c);
    await tap("Profile");
    await tap("My collection");
    await tap("Treasures");
    await page.getByLabel("Level 1", { exact: true }).tap();
    await page.getByText("Stop", { exact: true }).waitFor();
    await tap("Adventure");
    await tap("Butterfly trails");
    await page.getByLabel("Jump to page, page 1 of 88").tap();
    const input = page.getByLabel("Page number from 1 to 88");
    await input.fill("89");
    if (await page.getByLabel("Go to page").isEnabled())
      throw Error("Out-of-range directory jump allowed");
    await input.fill("88");
    await page.getByLabel("Go to page").tap();
    await page.getByLabel("Jump to page, page 88 of 88").waitFor();
    await page
      .getByLabel(/^Level 997 · /)
      .first()
      .waitFor();
    await dock.getByRole("button", { name: "Adventure" }).tap();
    await tap("Secret Garden");
    await shot(6);
    await page.getByText("Secret Garden 1", { exact: true }).waitFor();
    await dock.getByRole("button", { name: "Adventure" }).tap();
    if (await page.getByText("Endless · Locked").count())
      throw Error("Locked mode visible");
    await dock.getByRole("button", { name: "Adventure", exact: true }).tap();
    await tap("Level map");
    await activeSection("Adventure");
    await page.getByLabel("Level 6", { exact: true }).tap();
    await page.setViewportSize({ width: 360, height: 680 });
    await tap("Hint");
    await tap("Hint");
    await tap("Hint");
    await shot(7);
    await page.getByText(/Tap [A-E][1-5] to bring/).waitFor();
    await checkFrames();
    if (failures.length) throw Error(failures.join());
  } finally {
    await browser.close();
  }
})();
