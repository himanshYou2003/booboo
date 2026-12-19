const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const url = process.env.BLOOM_PREVIEW ?? "http://127.0.0.1:4173";
const api = "http://127.0.0.1:4000/v1/me";
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  });
  let token;
  try {
    const device = async () => {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      page.setDefaultTimeout(18000);
      page.on("pageerror", (e) => console.error(e.message));
      await page.goto(url);
      await page
        .getByTestId("bottom-navigation")
        .getByLabel("Profile", { exact: true })
        .tap();
      await page.getByLabel("Game backup", { exact: true }).tap();
      return page;
    };
    const page = await device();
    const created = page.waitForResponse(
      (response) =>
        response.url() === api.replace("/me", "/players") &&
        response.status() === 201,
    );
    await page.getByText("Enable backup", { exact: true }).tap();
    token = (await (await created).json()).token;
    await page.getByText("Show backup key").tap();
    assert.equal(await page.getByText(token, { exact: true }).count(), 1);
    await page.getByText("Home", { exact: true }).tap();
    await page.getByTestId("play-puzzle").tap();
    const pushed = page.waitForResponse(
      (response) =>
        response.url() === api &&
        response.request().method() === "PUT" &&
        response.request().postDataJSON()?.save?.runs?.["classic/0"]?.path
          ?.length === 1 &&
        response.ok(),
    );
    await page.locator('[aria-label="C1 merge"]').tap();
    const revision = (await (await pushed).json()).revision;
    const other = await device();
    await other.getByLabel("Backup key", { exact: true }).fill(token);
    await other.getByText("Review backup").tap();
    await other.getByText("Replace local save").tap();
    await other.getByText("Backed up · revision " + revision).waitFor();
    await other.getByText("Home", { exact: true }).tap();
    await other.getByTestId("play-puzzle").tap();
    await other.getByText("Tap the center to gather all six.").waitFor();
    const win = other.waitForResponse(
      (r) =>
        r.url() === api &&
        r.request().method() === "PUT" &&
        r.request().postDataJSON()?.save?.order?.length === 1 &&
        r.ok(),
    );
    await other.locator('[aria-label="C3 merge"]').tap();
    await win;
    await page.getByText("Restart", { exact: true }).tap();
    await page
      .getByTestId("bottom-navigation")
      .getByLabel("Profile", { exact: true })
      .tap();
    await page.getByLabel("Game backup", { exact: true }).tap();
    await page.getByText(/A newer backup exists/).waitFor();
    console.log(
      "Private backup, automatic upload, cross-device restore, finish and stale-write protection passed",
    );
  } finally {
    if (token) {
      const headers = { authorization: "Bearer " + token };
      const state = await (await fetch(api, { headers })).json();
      const result = await fetch(api, {
        method: "DELETE",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "DELETE", revision: state.revision }),
      });
      assert.equal(result.status, 204);
    }
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
