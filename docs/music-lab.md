# Music lab (MAX-096)
Goal: judge our music without a human, then write a title song and a diner song people replay. **Status: ears installed, first calibration done, the ears are NOT good enough to choose songs. No new music written yet; the game's music is unchanged.**

## What installs and runs (CPU only, all under `~/.cache/max-cooking/ears`)
| Listener | Source | Licence | What it gives |
|---|---|---|---|
| EfficientAT mn40_as_ext + dymn20_as | GitHub releases, fschmid56/EfficientAT | MIT | 527 AudioSet tags (Happy music, Funk, Ringtone, Video game music) |
| Short-chunk CNN, Million Song tags | GitHub, minzwon/sota-music-tagging-models | MIT | 50 tags (catchy, happy, funk, party) |
| AudioCLIP full | GitHub releases, AndreyGuzhov/AudioCLIP | MIT | text against sound |
- `w/passt20.pt` (PaSST, Apache-2.0) is downloaded but not wired in. Licences are those of the repositories; terms of the training data were not reviewed.
- Python 3.14 venv with torch 2.10.0, torchaudio 2.10.0, torchvision 0.25.0, installed with `--no-deps`: newer ARM builds on PyPI need GPU libraries. `AudioCLIP/utils/__init__.py` was emptied (it imports unused dataset code).
- Blocked: huggingface.co, download.pytorch.org, dl.fbaipublicfiles.com, zenodo.org, tfhub.dev, archive.org, incompetech.com, freemusicarchive.org, opengameart.org. Message: `Approval required for huggingface.co:443. Review and respond with: sbx policy approval ls` (HTTP 403). So the two tools made for this job, Audiobox Aesthetics and LAION-CLAP, could not be tried.

## Tools
- `node tools/music-render.mjs --out DIR --only title,diner --sec 60 [--src other-music.js] [--patch file.js]` renders WAV files.
- `~/.cache/max-cooking/ears/venv/bin/python -I tools/music-ears.py --json out.json DIR` listens (loudness matched first).
- `lab/` in the cache folder holds the calibration scripts (`cal.py`, `degrade.py`), the patches that break our songs (`p/`), the results so far, and `music-v0.js`, the music before this issue.

## Calibration so far
Share of pairs in which the better track scored higher: 1.00 = always, 0.50 = coin toss. References: 35 openly distributed tracks (mixed styles, one is not music). Ours: 5 current tracks against 4 songs broken in 4 ways. Degraded references: only 46 of 147 files had finished, so those columns are provisional. Very small sets.
| Measure | reference > slices shuffled | reference > clashing copy | ours > wrong notes | ours > scrambled rhythm | ours > bare ringtone | ours > one bar looped | reference > ours |
|---|---|---|---|---|---|---|---|
| AudioCLIP good minus bad prompts | 0.48 | 0.37 | 0.55 | 0.60 | 1.00 | 0.40 | 0.34 |
| AudioSet Happy music | 0.48 | 0.60 | 0.70 | 0.70 | 0.80 | 0.70 | 0.43 |
| Million Song "catchy" | 0.58 | 0.69 | 0.50 | 0.70 | 0.00 | 0.35 | 0.41 |
| Pulse strength (signal) | 0.99 | 0.92 | 0.70 | 0.90 | 1.00 | 0.30 | 0.21 |
| Material returns (signal) | 0.90 | 0.77 | 0.65 | 0.60 | 0.75 | 0.00 | 0.33 |
- **Verdict: do not use any tagger or text score to pick songs.** They name the style and timbre but hardly notice wrong notes or shuffled music; "catchy" even prefers the bare ringtone. Pulse strength tells broken rhythm from intact, but not a good song from a dull one.
- Useful hint on sound: the taggers hear our title as "electronic, techno, drum machine, dubstep", not as funk or a band.
- Not checked: that every AudioCLIP weight loaded (`strict=False`) and that its input scale is right.

## Next steps
1. If the two model hosts get approved, try Audiobox Aesthetics and LAION-CLAP with the same calibration (check weight licences first). Otherwise finish the calibration and try a small classifier on the saved embeddings, tested on songs it never saw.
2. Without a trusted judge, choose songs by theory (`tools/music-lint.mjs`), hook recurrence and groove measures, and the client's thumbs votes; say so openly.
3. Title song first, then diner: several alternatives, better drums, bass and band sounds, human timing. Log versions here.
4. Thumbs up/down in `tools/music-player.html`, before/after files for the client, `audio-e2e` at 44.1, 48 and 96 kHz, `npm run check`.
