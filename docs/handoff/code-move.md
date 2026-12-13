# Code move (MAX-034): where it stands
Plan: `docs/ARCHITECTURE.md`. Baseline tag: `before-modules` (68c8a9e). Branch: `worktree-agent-a5681dd22a178a2ce`.

## Done
- **Step 0**: baseline tagged, quick golden run identical on it.
- **Step 1a, a1bc6d1**: `js/` moved to `src/` with `git mv`, all 27 files 100% unchanged. All Node tools load the game through `tests/helpers/load.mjs`.
- **Step 1b, 137749f**: `app.html` (dev page), `src/app/main.js` (load order), `tools/build.mjs`, built `index.html`. The title and settings screens show build time and source id (a page element, so golden pictures are unaffected).
- **Not started in the repository**: step 2 (format, `check-layers`), step 3 (core, registries), step 4.

## Last results
All on the code of 137749f, against `before-modules`:
- `golden --full`: identical. 52 simulation checks, 65 pictures, 13 tracks, 45 s. `--quick` was about 12 s at each commit's stage.
- `npm run check`: ALL PASS, 2 min 7 s (927 unit tests, 2 known bugs). `tools/e2e.mjs`: 24 of 24, 3 min 14 s.
- Root `index.html` from file://, offline, in the container's Chromium: opens without errors. Not tried on a Mac or in Safari.

## Continue here
1. **Step 2.** Add `@biomejs/biome` 2.6.11 exactly, with scripts `format` and a check in `tools/check-all.sh`. Tried on a copy only: `lineWidth` 120, 2 spaces, single quotes, `linter.rules.preset: "recommended"` (the older `recommended` key is deprecated). It formatted 58 of 85 files; golden was not run on the result. The recommended lint rules report hundreds of findings, so choose a few rules or record a list. Format in one commit, put its hash in `.git-blame-ignore-revs`, then write `tools/check-layers.mjs`.
2. **Step 3.** Event bus from `src/sim/mods.js`, `makeRng` from `src/sim/sim.js`, save from `src/content/upgrades.js` into `src/core/`; then `content/data.js` and `content/looks.js`. Keep everything on `window.MAX` too.
3. Still describing `js/`: DESIGN.md, README.md, docs/STUDIO.md, `.claude/agents/*.md`. ARCHITECTURE.md has not been updated for the deviations below.

## Deviations from the plan
- Step 1 is two commits, so the pure renames stay playable. `engine/main.js` became `src/app/boot.js`.
- `src/content/upgrades.js` still holds save and progress; `src/sim/levels.js` still holds kitchen data and builder. Drawings are all in `src/art/` until packs exist.
- `index.html` was committed on the branch once, because the old source page could not stay. The integrator rebuilds it: `node tools/build.mjs --release`. `npm run check` compares it with the source on main only.
- The build also writes `dist/max-cooking.js`, used by the Node tests and `tools/sheet.html`. Tools rebuild `dist/` when the source changed, so do not edit `src/` while a check runs.
- `package.json` is now `"type": "module"`.

## Step 4 split (draft, not yet in ARCHITECTURE.md; needs steps 2 and 3 first)
| Job | Files | Role | Watch out for |
|---|---|---|---|
| Sim | `src/sim`, `src/app/input.js`, `src/app/bot.js`, `src/content/upgrades.js` | gameplay-engineer | calls `MAX.fx.text`, reads `MAX.art.customer` and `MAX.input` |
| Render | `src/render` | ui-engineer | `ui.js` wraps `MAX.drawBoss` |
| UI | `src/ui`, `src/app/boot.js` | ui-engineer | one file per screen |
| Audio | `src/audio`, `tools/music-*`, `tools/audio-e2e.mjs` | audio-engineer | `tools/music-player.html` loads `music.js` as a classic script and breaks once it has imports; `audio-e2e` replaces `MAX.emit` |
| Art | `src/art` | artist | about 20,700 lines once formatted; `portraits.js` is 4,858 |

Verify each: quick golden per commit, full per batch, `npm run check`. A self-contained mode such as "One More Second" (MAX-088, MAX-089) belongs in `src/modes/one-more-second/`, a new layer that only `app` may import.
