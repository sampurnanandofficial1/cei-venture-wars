# Swimming with Sharks — solo story game

The root experience is a phone-first ten-call story game. The six-team facilitator console is retained at `/classic/`.

## Deploy
1. The existing console entry is retained at `classic/index.html`; root `index.html` is the solo game.
2. Create a Google Sheet, open Extensions → Apps Script, paste `apps-script/Code.gs`, and replace `CHANGE_ME_TO_A_LONG_RANDOM_KEY` in `RESULTS_KEY`.
3. Deploy → New deployment → Web app; Execute as: Me; Who has access: Anyone. Copy the URL.
4. Add the URL to `settings.json` as `submit_url`; set `results_key` to the same key. Keep both empty for local play.
5. Commit to `main`. GitHub Actions builds and deploys GitHub Pages. Test with `?test=1`; assign students with `?p=1`, `?p=2`, etc. Results view: `?view=results&key=YOURKEY`.

## Run a session
Students complete ten calls in about 15 minutes. Odd/even participant numbers allocate analyst advice. Answers persist locally; the memo appears after call 10. Use the results view for the aggregate debrief. The classic console remains available at `/classic/`.

## Local preview
The solo game is static HTML. The classic console uses the repository Vite setup: `npm ci && npm run dev`.
