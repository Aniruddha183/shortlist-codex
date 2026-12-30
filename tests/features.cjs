const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e));
    await p.setContent("<h1>Sample candidate</h1><p>Built React tools</p>");
    const pdf = await p.pdf();
    await p.addInitScript(() => {
      window.SpeechRecognition = class {
        start() {
          this.onresult({
            resultIndex: 0,
            results: [
              { isFinal: true, 0: { transcript: "I built a React tool." } },
            ],
          });
        }
        stop() {
          this.onend();
        }
        abort() {
          this.onend();
        }
      };
    });
    await p.goto(
      process.argv[2] ||
        "file://" + require("path").resolve(__dirname, "../index.html"),
    );
    const click = (t) => p.getByText(t, { exact: true }).first().click();
    await click("Analytics");
    await p.getByText("50%", { exact: true }).waitFor();
    await click("Résumé studio");
    await p
      .locator("#pdf")
      .setInputFiles({
        name: "test.pdf",
        mimeType: "application/pdf",
        buffer: pdf,
      });
    await click("Use extracted text");
    assert.match(await p.inputValue("#resume"), /Built React tools/);
    await click("Interview prep");
    await click("Start practice");
    await click("Dictate");
    await click("Stop");
    assert.equal(await p.inputValue("#response"), "I built a React tool.");
    await p.keyboard.press("Escape");
    await click("Add application");
    await p.route("https://boards-api.greenhouse.io/**", (route) =>
      route.fulfill({
        json: {
          title: "Designer",
          company_name: "Acme",
          content: "&lt;p&gt;Build components&lt;/p&gt;",
        },
        headers: { "access-control-allow-origin": "*" },
      }),
    );
    await p.fill(
      "[name=url]",
      "https://job-boards.greenhouse.io/acme/jobs/123",
    );
    await click("Import URL");
    await p.getByText(/Imported. Verify/).waitFor();
    assert.equal(await p.inputValue("[name=jd]"), "Build components");
    assert.deepEqual(errors, []);
    console.log("PASS · analytics, PDF, simulated speech and job import");
  } finally {
    await b.close();
  }
})();
