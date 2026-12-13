# Concert Scout — GitHub interface + Google Sheets data

This folder is intentionally separate from the Daddy Academy homepage.

## Current state
- `index.html`: responsive concert dashboard hosted by GitHub Pages.
- `backend/Code.gs`: Google Apps Script backend to paste into the master Sheet's Apps Script editor.
- [Master Google Sheet](https://docs.google.com/spreadsheets/d/1ikQJwImfP0YO2scYijW86q-u3j-DCpEU6lv1Dog1idI/edit): Artists, People, Concerts, Settings, SyncLog.
- The master spreadsheet has 26 Claire Spotify-followed artists and 18 November 2026 historical concert records.
- The dashboard starts in **demo mode** with a smaller public-data snapshot. Until you deploy Apps Script, demo changes stay in that browser.
- Live Ticketmaster querying requires a separate Ticketmaster API key set in Apps Script Properties.

## One-time connection
1. Open the [master Google Sheet](https://docs.google.com/spreadsheets/d/1ikQJwImfP0YO2scYijW86q-u3j-DCpEU6lv1Dog1idI/edit).
2. Choose **Extensions → Apps Script** and paste `backend/Code.gs` into the editor.
3. Under **Project Settings → Script Properties**, add:
   - `SCOUT_ACCESS_TOKEN`: a new private random string, at least 24 characters. Do not add this to GitHub.
   - `TICKETMASTER_KEY`: optional, once ready. Do not add this to GitHub or the sheet.
4. In Apps Script set the project timezone to **America/Los_Angeles**, then choose **Deploy → New deployment → Web app**. Select **Execute as Me**, **Who has access: Anyone**. **The endpoint is publicly reachable, so protect the token**; the code refuses data access without it. For a stronger multiuser security model, move to OAuth or a private server.
5. Copy the deployment's `/exec` URL. On the GitHub Concert Scout page, open **Connections**, paste the URL and the access token, then press **Connect to Google Sheets**.
6. Verify that the dashboard switches from Demo to **Google Sheets connected** and that updating one artist preference persists in the master sheet.
7. With a provider API key configured, test **Search live concerts**, **Store**, **Refresh**. If these don't respond, inspect browser developer tools for third-party frame restrictions; Google Apps Script's HTML-service iframe integration is deployment-dependent and not yet end-to-end validated.
8. After a successful provider search, optionally run `installWeeklyTrigger()` once from Apps Script. You must authorize Google prompts manually.

## Data contract
- `Artists`: artist rows; person columns with `✓` for a match.
- `People`: name, active state, notes.
- `Concerts`: one performance per row. Never discard a stored event merely because a later source search omitted it.
- `Settings`: location and display defaults, **not API secrets**.
- `SyncLog`: import and search activity.

## Important limits
- GitHub Pages is static and does not run Python, Google Apps Script, or scheduled jobs.
- Google Sheets/Apps Script have quotas; some public concert pages forbid scraping.
- Initial November 22, 2026 sample listings are **not freshly verified**. Date filters exclude past events.
- The default six-hour drive uses labeled approximate city estimates in demo mode; a real routing provider is needed for accurate driving times for all US cities.
- The global 12-month horizon is a design preference; actual date coverage depends on your concert provider.
- Nothing is currently scheduled or auto-refreshed until the user deploys the script and authorizes a trigger.

## Temporary hosting
Because this connected GitHub account exposes the existing Daddy Academy repository and not a create-repository action, the application is currently under `/Daddy-academy/concert-scout/`. It does not change the Academy root page. Moving this folder to a dedicated repository later is recommended.
