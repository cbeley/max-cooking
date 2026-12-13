#!/usr/bin/env python3
"""Listens to rendered tracks with open audio models and measures them. Setup and how far to trust it: docs/music-ears.md.

usage: ~/.cache/max-cooking/ears/venv/bin/python -I tools/music-ears.py [--json out.json] [--full] file.wav [more files or folders]

Every file is brought to the same loudness first, so louder does not win. Nothing leaves this machine.
Listeners: EfficientAT mn40 and dymn20 (AudioSet tags, MIT), short-chunk CNN (Million Song tags, MIT), AudioCLIP (text against sound, MIT)."""
import sys, os, json, types, glob, warnings, contextlib, io, shutil
warnings.filterwarnings('ignore')
HOME = os.environ.get('MC_EARS', os.path.expanduser('~/.cache/max-cooking/ears')); SRC = HOME + '/src/'; W = HOME + '/w/'
import numpy as np, torch, torch.nn.functional as F, librosa, scipy.signal as sps
torch.set_grad_enabled(False); torch.set_num_threads(int(os.environ.get('MC_THREADS', 8)))
SR = 44100


@contextlib.contextmanager
def project(name):
    """Import from one model's source folder, then forget its module names, because they clash (models, model, utils)."""
    old, cwd, before = list(sys.path), os.getcwd(), set(sys.modules); sys.path.insert(0, SRC + name); os.chdir(SRC + name)
    try:
        with contextlib.redirect_stdout(io.StringIO()): yield
    finally:
        sys.path[:] = old; os.chdir(cwd)
        for m in set(sys.modules) - before:
            if m.split('.')[0] in ('models', 'model', 'utils', 'helpers', 'modules', 'attention_modules'): del sys.modules[m]


def weights(f): return torch.load(f, map_location='cpu', weights_only=True)  # weights_only: a downloaded file may not run code


class AudioSet:
    sr, sec = 32000, 10

    def __init__(s):
        with project('EfficientAT'):
            from models.mn.model import get_model as mn
            from models.dymn.model import get_model as dymn
            from models.preprocess import AugmentMelSTFT
            from helpers.utils import labels
            s.labels = list(labels); s.nets = []
            for make, w, f in ((mn, 4.0, 'mn40_ext.pt'), (dymn, 2.0, 'dymn20.pt')): m = make(width_mult=w); m.load_state_dict(weights(W + f)); s.nets.append(m.eval())
            s.mel = AugmentMelSTFT(n_mels=128, sr=32000, win_length=800, hopsize=320).eval()

    def __call__(s, x):
        spec = torch.cat([s.mel(w[None]) for w in x])[:, None]; lo, em = zip(*[n(spec) for n in s.nets]); lo = [l.reshape(len(x), -1) for l in lo]
        return (sum(lo) / len(lo)).numpy(), em[0].reshape(len(x), -1).numpy()


class MSD:
    sr, sec = 16000, 3.69

    def __init__(s):
        with project('sota-music-tagging-models/training'):
            import model
            s.net = model.ShortChunkCNN_Res(); d = weights(SRC + 'sota-music-tagging-models/models/msd/short_res/best_model.pth')
            s.net.spec.mel_scale.fb = d['spec.mel_scale.fb']; s.net.load_state_dict(d); s.net.eval()
        s.labels = [l.strip() for l in open(SRC + 'sota-music-tagging-models/split/msd/50tagList.txt') if l.strip()]

    def __call__(s, x):
        hid = []; h = s.net.relu.register_forward_hook(lambda m, i, o: hid.append(o)); p = s.net(x).clamp(1e-6, 1 - 1e-6); h.remove()
        return torch.log(p / (1 - p)).numpy(), hid[-1].numpy()


class Clip:
    sr, sec = 44100, 5
    GOOD = ['catchy happy funk music', 'upbeat cheerful pop song with a great groove', 'professional studio recording of a band playing funk', 'fun energetic video game theme music']
    BAD = ['cheap ringtone', 'annoying beeping telephone', 'out of tune music played badly', 'boring monotonous noise']

    def __init__(s):
        ig = types.ModuleType('ignite_trainer'); ig.AbstractNet = torch.nn.Module; ig.AbstractTransform = torch.nn.Module; sys.modules['ignite_trainer'] = ig  # training helpers we do not need
        tc = types.ModuleType('termcolor'); tc.colored = lambda t, *a, **k: t; sys.modules.setdefault('termcolor', tc)
        bpe = SRC + 'AudioCLIP/assets/bpe_simple_vocab_16e6.txt.gz'
        if not os.path.exists(bpe) or os.path.getsize(bpe) < 100000: shutil.copy(W + 'bpe_simple_vocab_16e6.txt.gz', bpe)
        with project('AudioCLIP'):
            from model import AudioCLIP
            s.net = AudioCLIP(pretrained=False); s.net.load_state_dict(weights(W + 'audioclip.pt'), strict=False); s.net.eval(); s.text = s.embed(s.GOOD + s.BAD)
        s.labels = s.GOOD + s.BAD

    def embed(s, words): return F.normalize(s.net.encode_text([[w] for w in words]), dim=-1)

    def __call__(s, x):
        e = F.normalize(torch.cat([s.net.encode_audio(w[None, None] * 32768.0) for w in x]), dim=-1); return (100 * e @ s.text.T).numpy(), e.numpy()


def lufs(y):
    """Loudness after BS.1770, close enough to bring files to one level."""
    z = sps.lfilter(*sps.butter(2, 60 / (SR / 2), 'high'), y); z = z + .58 * sps.lfilter(*sps.butter(1, 1500 / (SR / 2), 'high'), z); n = int(.4 * SR)
    l = -.691 + 10 * np.log10(np.array([np.mean(z[i:i + n] ** 2) for i in range(0, len(z) - n, n // 2)]) + 1e-12); l = l[l > -70]
    return float(-.691 + 10 * np.log10(np.mean(10 ** ((l[l > l.mean() - 10] + .691) / 10)))) if len(l) else -70.


def signal(y):
    """Facts a listener would notice: spectral balance, pulse, how often material returns, how much it varies."""
    d = {}; m = librosa.resample(y, orig_sr=SR, target_sr=22050); S = np.abs(librosa.stft(m, n_fft=2048, hop_length=512)) ** 2; f = librosa.fft_frequencies(sr=22050, n_fft=2048); tot = S.sum() + 1e-9
    for n, lo, hi in (('sub', 20, 120), ('low', 120, 400), ('mid', 400, 2000), ('pres', 2000, 6000), ('air', 6000, 11025)): d['e_' + n] = float(10 * np.log10(S[(f >= lo) & (f < hi)].sum() / tot + 1e-9))
    on = librosa.onset.onset_strength(y=m, sr=22050); ac = librosa.autocorrelate(on - on.mean()); ac = ac / (ac[0] + 1e-9); d['pulse'] = float(ac[12:130].max()); d['crest'] = float(20 * np.log10(np.abs(y).max() / np.sqrt(np.mean(y ** 2))))
    C = librosa.feature.chroma_stft(y=m, sr=22050, hop_length=2048); M = librosa.feature.mfcc(y=m, sr=22050, hop_length=2048, n_mfcc=13)[1:]; k = min(C.shape[1], M.shape[1])
    X = np.vstack([librosa.util.normalize(C[:, :k], axis=0) * 2, (M[:, :k] - M[:, :k].mean(1, keepdims=True)) / (M[:, :k].std(1, keepdims=True) + 1e-6)]); w = int(2 * 22050 / 2048)
    Z = np.array([X[:, i:i + w].ravel() for i in range(0, k - w, w // 4)]); Z = Z / (np.linalg.norm(Z, axis=1, keepdims=True) + 1e-9); R = Z @ Z.T; n = len(R)
    d['return'] = float(np.mean([np.concatenate([R[i, :max(0, i - 8)], R[i, i + 8:]]).max() for i in range(n)])) if n > 20 else 0.; d['variety'] = float(1 - R.mean()); return d


LISTEN = {}


def listen(path, full=False, secs=60):
    y, _ = librosa.load(path, sr=SR, mono=True, duration=secs); l = lufs(y); y = y * 10 ** ((-18 - l) / 20); out = {'file': path, 'lufs_in': l, 'signal': signal(y)}
    for name, cls in (('audioset', AudioSet), ('msd', MSD), ('clip', Clip)):
        if name not in LISTEN: LISTEN[name] = cls()
        L = LISTEN[name]; z = librosa.resample(y, orig_sr=SR, target_sr=L.sr) if L.sr != SR else y; n = int(L.sec * L.sr); z = np.pad(z, (0, max(0, n - len(z)))); hop = n if name != 'clip' else n * 2
        x = torch.tensor(np.stack([z[i:i + n] for i in range(0, len(z) - n + 1, hop)]), dtype=torch.float32); lo, em = L(x); out[name] = {k: float(v) for k, v in zip(L.labels, lo.mean(0))}
        if full: out['emb_' + name] = em.mean(0).tolist()
    return out


def main():
    a = sys.argv[1:]; js = None; full = '--full' in a; a = [x for x in a if x != '--full']
    if '--json' in a: i = a.index('--json'); js = a[i + 1]; del a[i:i + 2]
    files = [f for p in a for f in (sorted(g for g in glob.glob(p + '/**/*', recursive=True) if g.endswith(('.wav', '.mp3', '.ogg', '.flac'))) if os.path.isdir(p) else [p])]; res = []
    for f in files:
        r = listen(f, full or bool(js)); res.append(r); top = lambda n, k=5: ', '.join(f'{x} {v:.1f}' for x, v in sorted(r[n].items(), key=lambda q: -q[1])[:k])
        print(f"{os.path.relpath(f)[-46:]:46s} | {top('audioset', 6)} | {top('msd')}", flush=True)
        if js: json.dump(res, open(js, 'w'))


if __name__ == '__main__': main()
