const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1380, height: 930 } });
    p.setDefaultTimeout(3500);
    let errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(e);
    });
    await p.goto(
      process.argv[2] ||
        "file://" + require("path").resolve(__dirname, "../index.html"),
    );
    await p.screenshot({ path: "desktop.png" });
    let click = (t) => p.getByText(t, { exact: true }).first().click(),
      fill = (name, t) => p.locator("[name=" + name + "]").fill(t);
    await click("Applications");
    await p.locator("input[type=search]").fill("Stripe");
    assert.equal(await p.locator("tbody tr").count(), 1);
    await p.locator("tbody tr").first().click();
    await click("Draft follow-up");
    assert.match(await p.locator("#message").inputValue(), /Stripe/);
    await p.keyboard.press("Escape");
    await p.locator(".demo").click();
    await click("Add application");
    await fill("company", "Test & Co");
    await fill("role", "Engineer");
    await fill("jd", "React TypeScript Python SQL");
    await fill("task", "Call");
    await fill("due", "2027-02-02");
    await click("Save application");
    await p.reload();
    await p.locator(".company").first().click();
    await click("Edit");
    await p.locator("select[name=stage]").selectOption("2");
    await click("Save application");
    await p.locator("aside button").filter({ hasText: "Follow-ups" }).click();
    await p.locator(".tick").first().click();
    assert.equal(await p.locator("[title=Reopen]").count(), 1);
    await click("Résumé studio");
    await p.locator("#resume").fill("Built things with Python and SQL");
    await p.getByText("50%", { exact: true }).waitFor();
    assert.match(await p.locator("#highlights").inputValue(), /SQL/);
    await click("Interview prep");
    await p.locator("summary").first().click();
    await p.locator("#answer0").fill("I enjoy testing");
    await p.reload();
    await click("Interview prep");
    assert.equal(await p.locator("#answer0").inputValue(), "I enjoy testing");
    await click("Settings");
    let [dl] = await Promise.all([
      p.waitForEvent("download"),
      click("Export JSON"),
    ]);
    let path = await dl.path();
    await click("Applications");
    await p.locator(".company").first().click();
    await click("Edit");
    p.on("dialog", (d) => d.accept());
    await click("Delete");
    assert.equal(await p.locator("tbody tr").count(), 0);
    await click("Settings");
    await p.locator("#import").setInputFiles(path);
    await p.locator(".company").filter({ hasText: "Engineer" }).waitFor();
    await p.locator(".demo").click();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.screenshot({ path: "mobile.png", fullPage: true });
    for (let n of [
      "Applications",
      "Follow-ups",
      "Résumé studio",
      "Interview prep",
      "Settings",
      "Overview",
    ]) {
      await p.locator(".mobile").click();
      await p.locator("aside button").filter({ hasText: n }).click();
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        n,
      );
    }
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await browser.close();
  }
})();
