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
        await wait(400);
        await page.screenshot({ path: "/tmp/bloom" + n + ".png" });
        console.log((await page.locator("body").innerText()).slice(0, 220));
      };
    const tap = async (s) => {
      await page.getByText(s, { exact: true }).first().tap();
      await wait(350);
    };
    const cell = async (s) => {
      await page
        .locator('[aria-label^="' + s + ' "]')
        .first()
        .tap();
      await wait(450);
    };
    await page.goto("http://localhost/");
    await page.getByLabel("Continue playing").tap();
    await shot(1);
    await cell("C1");
    await shot(2);
    await page.reload();
    await page.getByLabel("Continue playing").tap();
    await wait(600);
    await cell("C3");
    await shot(3);
    await tap("My garden");
    await page.locator('[aria-label="Level 1"]').tap();
    await shot(4);
    await tap("Back");
    await tap("Back to puzzle");
    await page.getByText("Level 1", { exact: true }).tap();
    await tap("2");
    await cell("B3");
    await tap("Hint");
    await shot(5);
    await tap("Undo");
    await cell("A3");
    await cell("C3");
    await tap("Next level");
    await cell("C3");
    await tap("Next level");
    for (const c of ["E3", "C3", "B4"]) await cell(c);
    await tap("Next level");
    for (const c of ["A4", "C4", "D3", "D4", "D3"]) await cell(c);
    await tap("My garden");
    await tap("Secret Garden");
    await shot(6);
    await page.getByText("Secret Garden 1", { exact: true }).waitFor();
    await page.getByLabel("Explore", { exact: true }).first().tap();
    await tap("Endless · Play 1");
    await page.getByText("Endless 1", { exact: true }).waitFor();
    await page.setViewportSize({ width: 360, height: 680 });
    await tap("Hint");
    await tap("Hint");
    await tap("Hint");
    await shot(7);
    await page.getByText(/Tap [A-E][1-5] to bring/).waitFor();
    if (failures.length) throw Error(failures.join());
  } finally {
    await browser.close();
  }
})();
