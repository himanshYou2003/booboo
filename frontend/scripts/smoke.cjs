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
    const dock = page.getByTestId("bottom-navigation");
    const activeSection = (name) =>
      dock.getByRole("button", { name, exact: true, pressed: true }).waitFor();
    await activeSection("Home");
    const topBar = page.getByTestId("top-bar");
    await topBar.waitFor({ state: "hidden" });
    await page.getByTestId("play-puzzle").tap();
    await activeSection("Explore");
    await topBar.getByRole("button", { name: "Field notes" }).tap();
    await page.getByText("Pip’s field notes").waitFor();
    await page.getByLabel("Merge flowers", { exact: true }).tap();
    await page.getByLabel("Try again", { exact: true }).tap();
    await page.getByLabel("Merge flowers", { exact: true }).waitFor();
    await topBar.getByRole("button", { name: "Back" }).tap();
    await shot(1);
    await cell("C1");
    await shot(2);
    await page.reload();
    await page.getByTestId("play-puzzle").tap();
    await wait(600);
    await cell("C3");
    await shot(3);
    await activeSection("Explore");
    await dock.getByRole("button", { name: "Level map", exact: true }).tap();
    await activeSection("Level map");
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
    await tap("Explore");
    await tap("Secret Garden");
    await shot(6);
    await page.getByText("Secret Garden 1", { exact: true }).waitFor();
    await dock.getByRole("button", { name: "Explore" }).tap();
    await tap("Endless · Locked");
    await activeSection("Level map");
    await page.getByLabel("Level 6", { exact: true }).tap();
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
