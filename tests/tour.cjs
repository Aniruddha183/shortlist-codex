const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  let b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 1040 } });
    p.setDefaultTimeout(4500);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e));
    await p.goto(
      process.argv[2] ||
        "file://" + require("path").resolve(__dirname, "../index.html"),
    );
    let click = (t) => p.getByText(t, { exact: true }).first().click();
    await click("Guided demo");
    await p.locator(".tour").waitFor();
    await click("Next");
    await p.locator(".evidence").waitFor();
    await p.screenshot({ path: "proof.png", fullPage: true });
    await click("Next");
    await p.locator("summary").first().click();
    await p.locator("#answer0").fill("Synthetic practice note");
    async function download(label, expected) {
      let [file] = await Promise.all([
        p.waitForEvent("download"),
        click(label),
      ]);
      assert(fs.readFileSync(await file.path(), "utf8").includes(expected));
    }
    await download("Download brief", "Synthetic practice note");
    await click("Next");
    await p.locator(".detail").first().click();
    await download("Calendar event", "BEGIN:VEVENT");
    await p.keyboard.press("Escape");
    await click("Finish");
    await p.locator(".tourlink").waitFor();
    await click("Interview prep");
    assert.equal(await p.locator("#answer0").inputValue(), "");
    assert.deepEqual(errors, []);
    console.log("Tour, evidence, brief, calendar and isolation passed");
  } finally {
    await b.close();
  }
})();
