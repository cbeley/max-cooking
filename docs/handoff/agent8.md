# Agent 8 handoff: music (js/audio/music.js)
State: all 9 tracks, stingers, director, MAX MODE and TACO TIME are written and run without errors. Nobody has listened to any of it yet.
Files: `js/audio/music.js`, `tools/music-player.html` (jukebox, opens from file://), `tools/music-lint.mjs` (theory check), `tools/music-measure.mjs` (offline render + numbers; `--only a,b --sec 16 --taco --quick`).

## Tracks (bpm, key, bars before looping)
title 114 G major 52 | map 92 C major 40 | diner 172 E major 64 (triplet swing) | neon 108 F# minor 48 | inferno 100 D minor 48 | volcano 158 A minor 52 (12/8) | orbit 122 E minor 48 | results 118 C major 32
boss (48 bars, rebuilt from the world's hook): diner 184 Em, neon 140 F#m, inferno 132 Dm, volcano 176 Am, orbit 146 Em
taco: 8 bars, host track's tempo and meter, parallel major of its key.
**MAX motif**: scale steps 1 3 5 6 5 8 (G major: G B D E D G), rhythm 3+3+2+2+2+4 sixteenths. `MOTIF` in music.js.

## How it connects
- `init` starts a 40 ms timer plus Worker ticks, 0.18 s lookahead (1.6 s when hidden). Late wake-ups skip silently.
- Director reads `MAX.game` at 10 Hz: streak, waiting customers, lowest patience, fires, time left, boss hp. Layers switch on bar lines with hysteresis.
- MAX enters on the first beat at least 0.42 s away (riser, then drop, +2 semitones, +5% tempo). Taco enters on the next beat, leaves on a bar line.
- Last 20 s: tempo up to +9%, ticking block, pulsing root. Pause: low-pass. Attract mode (`MAX.ui.demo`) keeps the title song.

## Measured (offline, Chromium in this sandbox)
- Current mix, 16 s renders of title, diner, neon, inferno, volcano, orbit, in low/mid/high/MAX/taco/taco+MAX: no NaN, no silent gaps, no dropped voices. Peak -5.0 to -1.3 dBFS after the built-in soft clipper, which bends 0 to 1.8% of samples.
- RMS at high: title -14.3, diner -14.8, neon -12.5, inferno -14.7, volcano -15.1, orbit -13.1 (2.6 dB spread). MAX: -14.0 to -12.2. Taco: -13.8 to -13.3.
- Energy below 120 Hz at high: 20 to 48%. Low intensity is 47 to 73%, since it is mostly drums and bass.
- Cost: 13x to 48x faster than real time; peak 30 voices, cap 64.
- map, results and all bosses were measured only on the OLDER mix (high RMS map not captured, results -14.1, bosses -13.1 to -12.4). Not re-measured since.
- Lint: 85 to 97% of melody notes are chord tones; all in scale or chord except one volcano note (below).
- One live run in headless Chromium: play, taco, MAX during taco, hand back, calm, all stingers, boss, pause, stop. Section and MAX flags changed as expected, no console errors.

## Known bugs and gaps
- `music-lint.mjs` exits 1: volcano section Z bar 2 has F# over an F chord (`1f#5!` in the mando and its motif shape).
- `MAX.music.beat` jumps when playback stops with `play(null)` (falls back to a wall-clock beat).
- The results screen draws stars but emits no event, so the `star` stinger never fires. Needs `MAX.emit('star',{n:1..3})` in ui.js (Agent 7's file). Not yet requested.
- Inferno is the darkest mix: 48% sub, 5.6% above 2 kHz at high. Neon is the loudest track.

## Not verified
- How anything sounds: groove, hooks, balance, the HEY shout, vocal lead, loudness against SFX.
- Full game run with audio.js: shiftstart, boss_in, shiftend, results hand-over, taco events, pause.
- Safari and real Mac hardware; background-tab behaviour; no click test at loop points beyond the largest-sample-jump figure; spectrograms not viewed.

## Remaining, in order
1. Client listens through `tools/music-player.html`; fix what sounds wrong.
2. Play one normal shift and one boss shift in the real game with sound.
3. Re-run `node tools/music-measure.mjs --only map,results,boss`; trim per-song `gain` if RMS differs by over 3 dB.
4. Get the `star` event added; fix the two small bugs above.
5. Loop-point click check across a full form; test in Safari.
