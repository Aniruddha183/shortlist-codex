# Shortlist

A personal job search dashboard built with Codex. Keep applications, follow-ups, résumé evidence and interview notes together. The app has no build step.

[Open Shortlist](https://shortlist-codex-183.vercel.app/) · [Try the four-step guided demo](https://shortlist-codex-183.vercel.app/?tour=1)

![Job pipeline with an upcoming technical interview](docs/desktop.png)

## Version 3

- In **Add application**, paste a public Greenhouse or Lever job URL and click **Import URL**. The browser requests that posting from the board. Check the result before saving, especially company names derived from account slugs. Other sites require manual entry.
- In **Résumé studio**, choose **Import PDF** and review the text before replacing your base résumé. PDF.js extracts selectable text on your device. Locked or scanned files need a text alternative. The limits are 25 pages and 10 MB.
- In **Interview prep**, start practice and select **Read aloud** or **Dictate**. The browser may use an external speech service. Allow microphone access only when you want to speak. Shortlist stores the transcript with the role, not the audio.
- **Get AI feedback** reviews the current answer. **Coach me on this device** offers résumé suggestions or interview questions. Both use WebLLM and Qwen2.5 1.5B on WebGPU. The initial download is around 1 GB and may take several minutes. Use a recent desktop Chrome browser with GPU acceleration. Inference uses the first 1,700 characters of the posting, 1,900 of the résumé and 1,200 of the current answer. Check generated advice yourself. No hosted API key is required.
- **Analytics** counts the milestones each role reached and shows recurring missing terms. Earlier steps are inferred from later stages. Older closed jobs without milestone data cannot be reconstructed.

PDF.js and WebLLM load on demand from jsDelivr with version and integrity checks. Model files are downloaded separately. These features need network access for setup. Use the HTTPS deployment for the full experience. The optional Python server is a separate OpenAI coaching path.

## From the daily plan to a practice answer

Daily Focus ranks outstanding actions by date, using the application stage to break ties. Open **View plan** to see the rest. In Applications, switch to **Board** and drag a role between stages or use its stage menu on mobile.

![Application stages](docs/board.png)

Select **Start practice** to rehearse answers with a 90-second timer. Pause as needed, check your answer for context, action and results, and revisit it later. The checklist is a self-assessment.

![Practice session](docs/practice.png)

## One role, from posting to interview

Maya is preparing for a frontend interview. A checklist tells her five of six terms match. The interesting part is the sixth. The posting asks for “accessibility” and her résumé says “accessible components.” A literal match misses that distinction. Shortlist shows the source lines so Maya can decide whether to describe a specific accessibility improvement or leave a gap. She can save an answer, download her interview brief and add a dated follow-up to her calendar.

![The studio traces matching terms to the original résumé](docs/proof.png)

The guided demo runs in memory. Exit to return to your existing workspace. Calendar downloads are all-day .ics files. Importing a file is a one-time copy, and edits do not sync. A downloaded text brief can contain your notes, answers and contact information. Treat it as private.

## Get started

1. Open index.html in Chrome. The first screen shows fictional sample applications. Select **Demo data · Switch to personal** to open your empty workspace. Settings lets you change the display name.
2. Add a job title, company and posting text. Choose a stage and optionally a next step with its due date. Open a role to edit it or draft a follow-up. Nothing is emailed automatically.
3. In Résumé studio paste your base résumé. The app checks literal terms and ranks relevant lines from your résumé. The percentage measures keyword coverage only. It does not predict hiring outcomes. Save edits to the role's highlights by typing. Rebuild regenerates the lines from your current résumé.
4. Interview prep uses the posting and matching skills to generate practice prompts. Expand a question to write an answer. Answers are saved per role and question. Changes to the description can change which questions are displayed.
5. Use **Prepare a prompt for Codex** to review, redact and copy a coaching request to your own chat. This is optional. Nothing is sent when you copy.

## Storage and privacy

Shortlist uses localStorage, without cloud sync or encryption. Use one tab at a time. Follow-ups appear in the app only. Use Settings → Export JSON to keep a private backup. Import replaces the active workspace. Only import your own backups. Browser profiles, file paths and the server URL may have separate storage. Export before moving the app or changing how you open it. Private browsing and clearing site data can erase records.

## Optional direct OpenAI coaching

Python 3.10+ and an API key with billing are required for direct generation. ChatGPT subscriptions are separate. The offline app and copyable prompts require neither a developer key nor a Python installation.

In a Mac terminal opened in this folder, run the following in zsh. The first command asks for your key without displaying it in history.

```zsh
read -rs 'OPENAI_API_KEY?OpenAI API key: '
echo
OPENAI_API_KEY="$OPENAI_API_KEY" python3 -B server.py
unset OPENAI_API_KEY
```

Open http://127.0.0.1:8765 and use the coach in Résumé studio or Interview prep. Only the explicit generation button sends your role, posting and résumé to OpenAI. Redact private information first. Responses appear on the current page and can be copied before navigating away. Default model is gpt-4.1-mini. Set OPENAI_MODEL to another compatible Responses API model if needed. Stop with Control+C. The server is for personal use on a trusted machine only. Do not publish it as a public service.

## How Codex helped

Codex built the dashboard and local server, wrote browser tests, and exercised the application in isolated Chrome profiles. Testing covered reload persistence, stage changes, filtering, backup recovery, preparation notes, guided demo isolation and exports. The public site performs model inference in the browser. The optional local server keeps the API credential outside the HTML.

## Verification

For the browser checks install Node.js and Google Chrome, then run these commands from the project folder. The feature suite downloads PDF.js, simulates speech recognition and uses a fixture for job import. The tests run with synthetic records in fresh profiles.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
node tests/test.cjs
node tests/tour.cjs
node tests/advanced.cjs
node tests/features.cjs
```



Run `python3 -B -m unittest -v test_server` in this folder for offline request and response tests. To check the interface, add a temporary demo role with “React TypeScript Python SQL” as its description and “Python and SQL” as your demo résumé. Expect 50% coverage. Complete a dated task, reopen it, export the demo workspace, remove the job, import the backup and check that the job returns.

The application code, styles and bundled icons are in index.html. Icon credits and license are in Lucide-LICENSE.txt. The sample companies are illustrative and do not indicate real applications or endorsements.
