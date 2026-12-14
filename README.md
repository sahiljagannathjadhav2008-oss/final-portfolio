# Sahil Jadhav — Agent-built portfolio

A static, cinematic developer portfolio. On load, **16 labelled agent cursors** burst out of a red "AS" badge, drag glass wireframe boxes (blue handles, name + size chips) across the real page, and the boxes dissolve into content while the page drifts slowly and continuously downward (~49 s). At the end all cursors fly into the contact-section sphere and stay there.

Built by Sahil Jadhav. Vite + React, no backend, no API keys. Fonts are bundled (no CDN).

## Edit the content
Everything (name, copy, projects, timeline, stack, links, agent roster/colours) lives in **`src/data/content.js`**. Wrap words in `*asterisks*` for the red accent.
The content is Sahil Jadhav's own (Nashik, Maharashtra, India). The layout and motion follow the reference video.

The email is shown as plain text (not a mailto link) and the button copies it. LinkedIn is empty until you add its URL in `content.js`.

## Run locally
```
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests
```
URL flags: `?build=off` (no animation), `?build=full` (force animation). Esc or the SKIP button ends the intro; REPLAY BUILD plays it again. Sound is off by default; `prefers-reduced-motion` shows the finished page.

## Deploy to GitHub Pages (important)
1. Put the **contents of this folder in the repository root** (`package.json`, `index.html`, `src/`, `.github/` must be at the top level, not inside a sub-folder).
2. Repo → **Settings → Pages → Build and deployment → Source = "GitHub Actions"** (NOT "Deploy from a branch" — that serves the raw source and shows a black page).
3. Push to `main`. Open the **Actions** tab → "Deploy to GitHub Pages" must turn green. If you changed the Pages source after pushing, click **Run workflow** / **Re-run all jobs**.
4. If a step is red, open it and read the error — that is the thing to fix.
5. Hard refresh (Ctrl+Shift+R) the site URL.

The workflow sets the correct base path automatically (`/<repo>/`, or `/` for a `user.github.io` repo) and uses `package-lock.json` (kept in the repo) for `npm ci`.

## Tests
`npm test` — unit tests (scheduler, task graph/deadlock check, camera curve, choreography validity, counters, content).
`npm run build && npm run preview` then `node tests/e2e/run.mjs` — Playwright checks of the production build (run with `VITE_BASE=/my-portfolio/` for both build and preview, or set `URL`). Needs Chromium (`npx playwright install chromium`).

## Honest limitations
- Layout and motion follow the reference video closely but not pixel-for-pixel.
- Hero card title/subtitle, the work intro, the credo line and the toolkit intro are short lines derived from your details — edit them in `content.js` if you want different wording.
- Tested in Chromium (desktop 1366×768 and 390 px mobile emulation); Safari/Firefox not tested.
- The page has no photo or figure at all (the hero is the giant PORTFOLIO word only).
