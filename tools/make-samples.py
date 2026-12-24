#!/usr/bin/env python3
"""Builds src/audio/samples.js: one small MP3 with recorded instruments (all CC0, see docs/CREDITS.md) plus an index.
Downloads the source recordings once to ~/.cache/max-cooking/samples. Needs numpy, scipy, soundfile, librosa and ffmpeg:
  ~/.cache/max-cooking/ears/venv/bin/python tools/make-samples.py [--q 4] [--wav preview.wav]
The MP3 starts with a click: the game finds it and so knows the offset, whatever padding a decoder adds."""
import sys, os, json, base64, subprocess, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf, scipy.signal as sps, librosa
SR = 44100; CACHE = os.path.expanduser('~/.cache/max-cooking/samples'); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
REPO = {'kit': 'sfzinstruments/virtuosity_drums/master', 'bass': 'sfzinstruments/karoryfer.black-and-blue-basses/main', 'gtr': 'sfzinstruments/karoryfer.black-and-green-guitars/main',
        'sax': 'sfzinstruments/karoryfer.weresax/master', 'upr': 'sfzinstruments/karoryfer.meatbass/master', 'orch': 'sgossner/VSCO-2-CE/master', 'body': 'sfzinstruments/body_percussion/HEAD',
        'vcsl': 'sgossner/VCSL/master', 'emily': 'sfzinstruments/karoryfer.emilyguitar/HEAD'}


def get(repo, path):
    f = os.path.join(CACHE, repo, path)
    if not os.path.exists(f):
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with urllib.request.urlopen(f'https://raw.githubusercontent.com/{REPO[repo]}/{urllib.parse.quote(path)}', timeout=60) as r: d = r.read()
        with open(f, 'wb') as o: o.write(d)
    y, sr = sf.read(f, always_2d=True); y = y.mean(1)
    return librosa.resample(y, orig_sr=sr, target_sr=SR) if sr != SR else y


def filt(y, kind, f, q=.707, g=0):  # RBJ filters: hp, lp, peak, high shelf, low shelf
    A, w = 10 ** (g / 40), 2 * np.pi * f / SR; c, al = np.cos(w), np.sin(w) / 2 / q; s = 2 * np.sqrt(A) * al
    if kind == 'hp': b, a = [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == 'lp': b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == 'pk': b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    elif kind == 'hs': b, a = [A * ((A + 1) + (A - 1) * c + s), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - s)], [(A + 1) - (A - 1) * c + s, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - s]
    else: b, a = [A * ((A + 1) - (A - 1) * c + s), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - s)], [(A + 1) + (A - 1) * c + s, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - s]
    return sps.lfilter(np.array(b) / a[0], np.array(a) / a[0], y)


def onset(y, th=.05):  # first sample that clearly rises, minus 1 ms
    i = np.argmax(np.abs(y) > th * np.abs(y).max()); return max(0, i - 44)


def cut(y, sec, fade=.06, start=None):
    y = y[onset(y) if start is None else start:][:int(sec * SR)].copy(); n = int(fade * SR); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2; y[:20] *= np.linspace(0, 1, 20); return y


def comp(y, th, ratio, att=.002, rel=.08):  # simple peak compressor
    env = np.empty_like(y); e = 0.; a, r = np.exp(-1 / att / SR), np.exp(-1 / rel / SR); x = np.abs(y)
    for i in range(len(y)): k = a if x[i] > e else r; e = k * e + (1 - k) * x[i]; env[i] = e
    g = np.where(env > th, (np.maximum(env, 1e-9) / th) ** (1 / ratio - 1), 1); return y * g


norm = lambda y, p=.9: y * p / np.abs(y).max()
def mics(piece, art, **g):
    ys = [get('kit', f'Samples/{m}/{piece}/{m}_{piece}_{art}.flac') * v for m, v in g.items()]; n = min(map(len, ys)); return sum(y[:n] for y in ys)


def kick(art, sub, f1):  # recorded kick with a tuned 808-style body under it
    y = norm(mics('kick', art, kickmic=1, mid=.5, room=.5)); y = y[onset(y):][:int(.42 * SR)]; y = filt(filt(y, 'pk', 320, 1, -7), 'pk', 3200, .9, 7); y = comp(norm(y), .35, 3)
    t = np.arange(len(y)) / SR; ph = 2 * np.pi * np.cumsum(f1 + 120 * np.exp(-t / .016)) / SR; return cut(np.tanh(1.5 * (norm(y) * .85 + sub * np.sin(ph) * np.exp(-t / .11) * np.minimum(1, t / .002))), .4, .1, 0)


def snare(art, sec=.42, drive=1.6, **g):
    y = norm(mics('snare', art, **(g or dict(snaremic=1, oh=.8, room=1.1, mid=.4)))); y = y[onset(y):]; y = filt(filt(y, 'pk', 200, 1, 4), 'hs', 6000, .7, 4); return cut(np.tanh(drive * comp(norm(y), .3, 3.5)), sec, .16, 0)


def simple(y, sec, hp=0, shelf=0, fade=.08, drive=0):
    y = y[onset(y):]
    if hp: y = filt(y, 'hp', hp)
    if shelf: y = filt(y, 'hs', 7000, .7, shelf)
    y = norm(y); return cut(np.tanh(drive * y) if drive else y, sec, fade, 0)


def perc(piece, f, sec, **k): return simple(get('kit', f'Samples/perc/mid/{piece}/{f}_Mid.wav'), sec, **k)


# Drums: name -> list of hits from soft to loud, '/' variants of one loudness are picked in turn by the game
DR = {
    'kick': lambda: [kick('snoff_vl4_rr1', .9, 50)], 'kickA': lambda: [kick('snoff_vl3_rr2', .45, 58), kick('snoff_vl4_rr3', .5, 58)],
    'snare': lambda: [snare('center_vl9', .3, 1.2), snare('center_vl24', .4), snare('rimshot_vl7', .45), snare('rimshot_vl9', .45)],
    'rim': lambda: [simple(mics('snare', 'crossstick_vl12', snaremic=1, oh=.7, room=.6), .22)],
    'hat': lambda: [simple(mics('hh', a, oh=1, mid=.5, snaremic=.3), .13, 350, 3, .05) for a in ('closed_vl2_rr1', 'closed_vl3_rr2', 'closed_vl4_rr1', 'closed_vl4_rr3')],
    'ohat': lambda: [simple(mics('hh', 'half_vl4_rr1', oh=1, mid=.4), .5, 350, 3, .25)],
    'ride': lambda: [simple(mics('ride', a, oh=1, mid=.5), .95, 300, 2, .5) for a in ('ride_vl2_rr1', 'ride_vl3_rr2')],
    'crash': lambda: [simple(mics('crash', 'crash_vl3_rr1', oh=1, room=.4), 1.9, 220, 2, 1.1)],
    'tom': lambda: [simple(mics('htom', 'center_vl14', mid=1, oh=.6, room=.7, snaremic=.5), .5, 60, 0, .2, 1.6)],
    'tamb': lambda: [perc('tambourine', f'Tamb1_Shake_rr{i}', .22, hp=900) for i in (1, 4)],
    'shaker': lambda: [perc('shaker', f'LShaker_Shake1D_rr{i}', .16, hp=900) for i in (2, 5)],
    'conga': lambda: [perc('conga', 'Conga_22_HitN_51_100_rr3', .34), perc('conga', 'Conga_22_HitN_101_127_rr4', .34)], 'slapc': lambda: [perc('conga', 'Conga_17_HitHM1_71_127_rr2', .2)],
    'bell': lambda: [perc('cowbell', 'Cowbell1_Normal_v3_rr2', .28, hp=200)],
    'clap': lambda: [clap(0), clap(2)], 'snap': lambda: [simple(get('body', f'Samples/body/{SNAP[i]}'), .2, 400) for i in (0, 1)],
    'guiro': lambda: [vc('Guiro/Guiro_Med_rr1_Mid.wav', .42)], 'guiroS': lambda: [vc('Guiro/Guiro_Fast_rr1_Mid.wav', .2), vc('Guiro/Guiro_Hit_rr2_Mid.wav', .16)], 'rattle': lambda: [vc('Vibraslap/Legacy/vibraslap_rr2.wav', 1.1, fade=.5)],
    'cast': lambda: [castanet('Claves1_Hit_v1_rr1_Mid.wav'), castanet('Claves1_Hit_v3_rr1_Mid.wav')],
}

SNAP = ('snap_l_rr1.wav', 'snap_r_rr2.wav')


def vc(f, sec, **k): return simple(get('vcsl', 'Idiophones/Struck Idiophones/' + f), sec, hp=300, **k)


def castanet(f):  # castanets out of claves (both are hard wood): only the first crack, bright, and the second shell a moment later
    y = get('vcsl', 'Idiophones/Struck Idiophones/Claves/' + f); y = norm(filt(y[onset(y):], 'hp', 1400)); t = np.arange(len(y)) / SR; y = y * np.exp(-t / .011)
    out = np.zeros(int(.09 * SR)); k = len(out); out += y[:k]; d = int(.0045 * SR); out[d:] += .6 * y[:k - d]; return cut(norm(filt(out, 'pk', 3000, 1, 4)), .08, .04, 0)


def mandolin(y):  # a mandolin out of an acoustic guitar: an octave up (a smaller body, a shorter ring), two strings per course a little apart, bright
    n = np.arange(len(y) // 2); up = np.interp(n * 2., np.arange(len(y)), filt(y, 'hp', 110)); m = np.arange(len(up)); t = m / SR
    two = up + .8 * np.interp(m * 1.0035, m, up, right=0); return norm(filt(filt(two * np.exp(-t / .45), 'hs', 3500, .7, 5), 'pk', 700, 1, -3))


def clap(o):  # six hands at slightly different moments
    out = np.zeros(int(.5 * SR))
    for j, dt in enumerate((0, .006, .011, .017, .009, .02)):
        y = norm(get('body', f'Samples/body/handclap_vl2_rr{(j + o) % 6 + 1}.wav')); y = y[onset(y):][:int(.3 * SR)]; i = int(dt * SR); out[i:i + len(y)] += y * (1 - j * .08)
    return cut(np.tanh(1.5 * norm(filt(filt(out, 'hp', 500), 'pk', 1500, .9, 3))), .3, .12, 0)


def f0(y, lo, hi):
    a = y[int(.12 * SR):int(.6 * SR)]
    f = librosa.pyin(a.astype(np.float64), fmin=lo, fmax=hi, sr=SR, frame_length=4096)[0]; return float(np.nanmedian(f))


def squeeze(y):  # an accordion out of a harmonica (both are free reeds): the same note three times, two of them slightly out of tune, and a soft octave below
    n = np.arange(len(y)); r = lambda k: np.interp(n * k, n, y); lo = r(.5); return norm(filt(y + .8 * r(1.0062) + .7 * r(.9945) + .35 * lo, 'hs', 5000, .7, -3))


named = lambda n: {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}[n[0]] - (n[1] == 'b') + 12 * int(n[-1])  # guitar library: c5 = 60; its muted notes are too short to measure
midi = lambda f: 69 + 12 * np.log2(f / 440)
SETS = {  # bank: (repo, file pattern, notes as the library writes them, lowest and highest Hz, seconds, treatment)
    'slap': ('bass', 'Samples/babyblue/reg/babyblue_{}_ff_rr2.wav', 'e2 g2 bb2 db3 e3 g3 bb3 db4 e4', 36, 220, 1.2, lambda y: np.tanh(1.5 * comp(norm(filt(filt(y, 'pk', 1500, .8, 5), 'pk', 250, 1, -2)), .4, 3))),
    'upr': ('upr', 'Samples/pizz/{}_vl4_rr1.wav', 'eb1 gb1 a1 c2 eb2 gb2 a2 c3', 34, 270, 1.0, lambda y: np.tanh(1.3 * comp(norm(filt(y, 'pk', 1100, .8, 5)), .4, 3))),
    'twang': ('gtr', 'Samples/green/ord/twang_{}_f_rr1.wav', 'e3 a3 d4 gb4 bb4 d5 gb5 bb5 d6 gb6 bb6', 70, 1500, 1.5, lambda y: np.tanh(2.2 * norm(filt(filt(y, 'hp', 80), 'pk', 2400, .8, 4)))),
    'scratch': ('gtr', 'Samples/green/stac/staccato_{}_rr1.wav', 'g4 c5 f5 bb5 eb6', 110, 1300, .3, lambda y: np.tanh(1.5 * norm(filt(y, 'hs', 2500, .7, 4)))),
    'trp': ('orch', 'Brass/Trumpet/susvib/Sum_SHTrumpet_susvib_{}_v2_rr1.wav', 'F2 A2 C3 D#3 G3 A#3 D4 F4 A4', 150, 1200, 1.25, lambda y: norm(filt(y, 'hs', 3000, .7, 4))),
    'trps': ('orch', 'Brass/Trumpet/stac/Sum_SHTrumpet_stac_{}_v3_rr1.wav', 'F2 A2 C3 D#3 G3 A#3 D4 F4 A4', 150, 1200, .38, lambda y: norm(filt(y, 'hs', 3000, .7, 3))),
    'tbn': ('orch', 'Brass/Tenor Trombone/vib/tenortbn_vib_{}_v1_1.wav', 'F1 A#1 D#2 G#2 C3', 70, 600, 1.0, lambda y: norm(filt(y, 'hs', 2000, .7, 5))),
    'sax': ('sax', 'Samples/alto/{}_f_rr1_cnd.wav', 'db2 f2 a2 db3 f3 a3 db4 f4', 90, 1100, 1.25, lambda y: norm(filt(y, 'hp', 90))),
    'piano': ('orch', 'Keys/Upright Piano/Player_dyn3_rr1_{}.wav', '010 014 018 020 022 024 026 028 030 034', 50, 2200, 1.3, lambda y: norm(filt(filt(y, 'pk', 2500, .8, 3), 'hp', 60))),
    'oca': ('vcsl', 'Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/StdOcarina_SusVib_{}.wav', 'A3 C4 D#4 F#4 A4 C5', 180, 2600, 1.25, norm),
    'reed': ('vcsl', 'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/Hohner-Super64_Normal _{}.wav', 'C3 E3 G3 C4 E4 G4 C5 E5', 90, 2400, 1.25, squeeze),
    'mut': ('orch', 'Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_{}_v3_rr1.wav', 'C3 D#3 G#3 A#3 D4 F4', 150, 1200, 1.25, norm),
    'mar': ('vcsl', 'Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_{}_med_01.wav', 'G2 B2 F3 C4 G4 B4 F5', 60, 2200, .7, norm),
    'nylon': ('emily', 'notes/{}_mf_rr1.wav', 'e2 a2 eb3 gb3 a3 c4 eb4 gb4 a4 c5 eb5', 60, 1300, 1.3, lambda y: norm(filt(y, 'hp', 70))),
    'mand': ('emily', 'notes/{}_mf_rr1.wav', 'gb3 a3 c4 eb4 gb4 a4 c5', 150, 600, .7, mandolin),
    'vln': ('orch', 'Strings/Violin Section/susVib/VlnEns_susVib_{}_v2.wav', 'G2 D3 A3 E4 B4 D5', 180, 2400, 1.25, lambda y: norm(filt(filt(y, 'hp', 160), 'hs', 4000, .7, 2))),
    'timp': ('vcsl', 'Membranophones/Struck Membranophones/Timpani 1/Hit/Timpani{}_Hit_v3_rr1_Sum.wav', '2 4', 55, 260, 1.1, lambda y: np.tanh(1.4 * norm(y))),
}

UP = {'mand': 2}  # banks whose treatment moves the pitch: by how much
FIX = {('timp', '2'): 122.3, ('timp', '4'): 168.9}  # a kettledrum's lowest strong partial, which the pitch finder misses


def main():
    jobs = [(r, p.format(n)) for r, p, ns, *_ in SETS.values() for n in ns.split()]
    with ThreadPoolExecutor(8) as ex: list(ex.map(lambda j: get(*j), jobs))
    gap = np.zeros(int(.03 * SR)); click = np.zeros(int(.08 * SR)); click[200:212] = .95; parts, pos, idx = [click], len(click), {'d': {}, 'i': {}}
    def put(y, p=.85): nonlocal pos; y = norm(y, p); s = [round(pos / SR, 5), round(len(y) / SR, 4)]; parts.extend([y, gap]); pos += len(y) + len(gap); return s
    for k, f in DR.items(): idx['d'][k] = [put(y) for y in f()]; print(k, len(idx['d'][k]), round(pos / SR, 1))
    for k, (r, p, ns, lo, hi, sec, fx) in SETS.items():
        rows = []
        for n in ns.split():
            y = get(r, p.format(n)); s = onset(y, .12 if r in ('sax', 'orch', 'vcsl') else .05); y = y[s:s + int((sec + .5) * SR)]; f = 440 * 2 ** ((named(n) - 69) / 12) if k == 'scratch' else FIX.get((k, n)) or f0(y, lo, hi); y = fx(y); f *= UP.get(k, 1); m = midi(f); rows.append([*put(cut(y, sec, .25 if sec > .5 else .08, 0)), round(f, 2)]); print(k, n, round(m, 2), end=' | ')
        idx['i'][k] = sorted(rows, key=lambda q: q[2]); print(round(pos / SR, 1))
    y = np.concatenate(parts); tmp = os.path.join(CACHE, 'pack'); sf.write(tmp + '.wav', y, SR)
    if '--wav' in sys.argv: sf.write(arg('--wav', ''), y, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp + '.wav', '-codec:a', 'libmp3lame', '-q:a', arg('--q', '5'), '-map_metadata', '-1', '-write_xing', '0', tmp + '.mp3'], check=True)
    b = open(tmp + '.mp3', 'rb').read(); b64 = base64.b64encode(b).decode(); click_at = 200 / SR
    with open(os.path.join(ROOT, 'src/audio/samples.js'), 'w') as o:
        o.write('// Recorded instruments, all CC0 (docs/CREDITS.md). Built by tools/make-samples.py; do not edit.\n(function () { const M = window.MAX = window.MAX || {}; M.samples = ' + json.dumps({'click': round(click_at, 6), **idx}, separators=(',', ':')) + ';\nM.samples.mp3 = `\n' + '\n'.join(b64[i:i + 160] for i in range(0, len(b64), 160)) + '`; })();\n')  # short lines: the build's safety check is slow on one long line
    print(f'{pos / SR:.1f} s, mp3 {len(b) / 1e6:.2f} MB, in the build {len(b64) / 1e6:.2f} MB')


main()
