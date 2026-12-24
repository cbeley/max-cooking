# Music lab (MAX-096)
Goal: judge our music without a human, then write a title song and a diner song people replay. **Status: new title song, new diner track and a recorded band are in. No tool can judge whether a tune is good, so the songs were chosen by songwriting craft. The client's ears decide.**

## Last try for ears: verdict
- **Audiobox Aesthetics** (code and weights CC-BY-4.0, weights from dl.fbaipublicfiles.com) was calibrated on the same set as below. Its enjoyment score picks the intact song over a shuffled, clashing or telephone copy **of the same song** in 98 to 100% of 49 pairs. Between different songs it is weak (0.76, 0.85, 0.91). It cannot tell our tracks from scrambled drums or one looped bar (0.60 unpaired, 0.50 paired), and its production score prefers the bare ringtone.
- **Use it only to compare two mixes of the same notes. Never to choose a song.**
- **LAION-CLAP** (CC0) was not tried: its weights come from us.aws.cdn.hf.co, which still needs an approval.
- More useful: the share of energy per octave against the 49 real tracks. The old diner and title were up to 10 dB stronger than the median real track between 1 and 8 kHz, which is thin and harsh. The new ones are mostly inside the middle 60% of real tracks.

## Hooks considered
Both songs share one idea: the call never changes, and the answer leaps higher each time, like somebody turning up the heat.
| Song | Hook | Contour and rhythm | Verdict |
|---|---|---|---|
| title | 1 "Order up": B B D, E D B, then G, next time A, next time B | repeated notes on 3+3+2, small arch, leap of a sixth, a seventh, an octave | **chosen**: easy to sing, the leap is the memory, and it grows |
| title | 2 scale walking down from G | smooth, even | pleasant, nothing to remember |
| title | 3 offbeat stabs on one note | strong groove | a riff, not a tune |
| title | 4 octave leap first, then steps down | famous shape | too close to well-known songs |
| diner | 1 "Flip it": B C# E, C# E, then C#, next time D | swing pickup, same call over a ragtime circle of chords, leap of a sixth, then a seventh | **chosen**: the chords move under a tune that stays |
| diner | 2 honking one note, then a third up | very rhythmic | tires quickly in a two minute loop |
| diner | 3 chromatic slide down | comic | funny once |
| diner | 4 the old climbing arpeggio | no repeated notes, no rest | no room for an answer |
| results | "Victory lap": the MAX motif A C# E F# E A on the title's 3+3+2, answers leap to B, C#, then E# over C#7 | a tone above the title, the same call-and-growing-answer idea | **chosen** (MAX-108): it is the game's motif, and it reads as the title song taking a bow |
| concert | "Save me a seat" (MAX-071): A A C F, then B flat B flat D G, the same shape a step higher; "I know I'm late" twice, the second over a borrowed B flat minor; "One more?" rises C to G and the crowd answers G to C | x x, a third, a leap of a fourth or a sixth onto the long note; within the octave A4 to A5 | **chosen**: a child can sing it after one chorus, and the crowd's answer works alone as a jingle. Measured: -16.0 LUFS over the whole show offline (blackout included), -21.5 LUFS on the music bus with the whole band in the real game, like the title (-21.0) and the diner (-21.2) |

## What installs and runs (CPU only, all under `~/.cache/max-cooking/ears`)
| Listener | Source | Licence | What it gives |
|---|---|---|---|
| EfficientAT mn40_as_ext + dymn20_as | GitHub releases, fschmid56/EfficientAT | MIT | 527 AudioSet tags (Happy music, Funk, Ringtone, Video game music) |
| Short-chunk CNN, Million Song tags | GitHub, minzwon/sota-music-tagging-models | MIT | 50 tags (catchy, happy, funk, party) |
| AudioCLIP full | GitHub releases, AndreyGuzhov/AudioCLIP | MIT | text against sound |
- `w/passt20.pt` (PaSST, Apache-2.0) is downloaded but not wired in. Licences are those of the repositories; terms of the training data were not reviewed.
- Python 3.14 venv with torch 2.10.0, torchaudio 2.10.0, torchvision 0.25.0, installed with `--no-deps`: newer ARM builds on PyPI need GPU libraries. `AudioCLIP/utils/__init__.py` was emptied (it imports unused dataset code).
- At the time of this first calibration most model hosts were blocked. Since then huggingface.co pages and dl.fbaipublicfiles.com opened; the Hugging Face download host (us.aws.cdn.hf.co) has not.

## Tools
- `node tools/music-render.mjs --out DIR --only title,diner --sec 60 [--src other-music.js] [--patch file.js]` renders WAV files.
- `~/.cache/max-cooking/ears/venv/bin/python -I tools/music-ears.py --json out.json DIR` listens (loudness matched first).
- `lab/` in the cache folder holds the calibration scripts (`cal.py`, `degrade.py`), the patches that break our songs (`p/`), the results so far, and `music-v0.js`, the music before this issue.

## Calibration
Share of pairs in which the better track scored higher: 1.00 = always, 0.50 = coin toss. References: 49 openly distributed tracks (mixed styles, one is not music). Ours: 5 current tracks against 4 songs broken in 4 ways. Degraded references: 147 files. "Ours" columns rest on very small sets.
| Measure | reference > slices shuffled | reference > clashing copy | ours > wrong notes | ours > scrambled rhythm | ours > bare ringtone | ours > one bar looped | reference > ours |
|---|---|---|---|---|---|---|---|
| AudioCLIP good minus bad prompts | 0.49 | 0.42 | 0.55 | 0.60 | 1.00 | 0.40 | 0.31 |
| AudioSet Happy music | 0.50 | 0.65 | 0.70 | 0.70 | 0.80 | 0.70 | 0.43 |
| Million Song "catchy" | 0.55 | 0.80 | 0.50 | 0.70 | 0.00 | 0.35 | 0.42 |
| Pulse strength (signal) | 0.98 | 0.92 | 0.70 | 0.90 | 1.00 | 0.30 | 0.25 |
| Material returns (signal) | 0.84 | 0.60 | 0.65 | 0.60 | 0.75 | 0.00 | 0.39 |
- **Verdict: do not use any tagger or text score to pick songs.** They name the style and timbre but hardly notice wrong notes or shuffled music; "catchy" even prefers the bare ringtone. Pulse strength tells broken rhythm from intact, but not a good song from a dull one.
- Useful hint on sound: the taggers hear our title as "electronic, techno, drum machine, dubstep", not as funk or a band.
- Not checked: that every AudioCLIP weight loaded (`strict=False`) and that its input scale is right.

## Next steps
1. The client compares the old and new files; thumbs votes decide the next round.
2. Give the other tracks the same treatment. They already play on the recorded instruments, but their notes are unchanged.
3. Check the map track's mix: with the same notes, the mix listener scored the new sound lower than the old (6.8 against 7.5).
