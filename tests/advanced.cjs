const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 1512, height: 990 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e));
    p.setDefaultTimeout(4500);
    await p.goto(process.argv[2] || "file://" + require("path").resolve(__dirname, "../index.html"));
    let click = (t) => p.getByText(t, { exact: true }).first().click();
    await click("View plan");
    await p
      .locator("dialog .task")
      .first()
      .getByText(/Linear/)
      .waitFor();
    await p.keyboard.press("Escape");
    await click("Start practice");
    await click("Start timer");
    await p.getByText("01:29", { exact: true }).waitFor();
    await click("Pause");
    await p
      .locator("#response")
      .fill(
        "My team needed a shared component library. I built reusable React components and documented keyboard navigation for each one.",
      );
    await p.locator(".checks input").first().check();
    await p.screenshot({ path: "practice.png" });
    await p.locator("#nextq").click();
    await click("Previous");
    assert(await p.locator(".checks input").first().isChecked());
    await p.reload();
    await click("Start practice");
    assert.match(await p.locator("#response").inputValue(), /React/);
    await p.keyboard.press("Escape");
    await click("Applications");
    await click("Board");
    await p.screenshot({ path: "board.png" });
    let lane = p.locator(".board section");
    await lane.first().locator("article").first().dragTo(lane.nth(1));
    await lane.nth(1).getByText("Figma", { exact: true }).waitFor();
    await lane.nth(1).locator("select").first().selectOption("2");
    assert.equal(await lane.nth(2).locator("article").count(), 3);
    await p.setViewportSize({ width: 375, height: 820 });
    await p.screenshot({ path: "boardmobile.png" });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.reload();
    await p.screenshot({ path: "phone.png" });
    assert.deepEqual(errors, []);
    console.log("PASS · daily plan, timer, practice storage, drag, stage picker, mobile");
  } finally {
    await b.close();
  }
})();
