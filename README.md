# MAX COOKING

[![check](https://github.com/cbeley/max-cooking/actions/workflows/check.yml/badge.svg)](https://github.com/cbeley/max-cooking/actions/workflows/check.yml)
[![pages](https://github.com/cbeley/max-cooking/actions/workflows/pages.yml/badge.svg)](https://github.com/cbeley/max-cooking/actions/workflows/pages.yml)

An arcade cooking game.

**Play in your browser:** https://cbeley.github.io/max-cooking/ (rebuilt and published on every push to `main`).
**Play offline:** double-click `index.html`, or download https://cbeley.github.io/max-cooking/max-cooking.html (the whole game in one file).

**Studio board:** https://cbeley.github.io/max-cooking/tracker/ (what's planned, in progress and done; same as `tracker/BOARD.md`).

Start here: [HANDOFF.md](HANDOFF.md).

## Workflows
- `check` (`.github/workflows/check.yml`): runs `npm run check` (unit, browser, data, story, level, sim, upgrade and audio checks) on `main` and on pull requests.
- `pages` (`.github/workflows/pages.yml`): builds `dist/max-cooking.html`, runs the browser smoke tests on it, and deploys it to GitHub Pages together with the studio board (`tracker/board.html` and `tracker/data.js`, served at `/tracker/`). Needs **Settings → Pages → Source: GitHub Actions** set once.
