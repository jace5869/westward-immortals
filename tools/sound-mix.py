# python3 tools/sound-mix.py shots/sound_terrace.wav : is the recorded match clean? Peaks, clipping, loudness of music and effects, how far the music steps back
import sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from importlib import import_module; M = import_module('sound-measure')
from scipy.io import wavfile
for f in sys.argv[1:]:
    sr, x = wavfile.read(f); x = x.astype(float) / 32768; mix, mus = x[:, :2], x[:, 2:]; fx = mix - mus; db = M.db; w = int(.4 * sr)
    pk = np.abs(mix).max(0); near = (np.abs(mix) > .85).any(1); st = lambda y: np.array([M.lufs(y[i:i + w], sr) for i in range(0, len(y) - w, w)]); a, b, c = st(mix), st(mus), st(fx); e = lambda y: 10 * np.log10(np.mean(10 ** (y[y > -60] / 10)) + 1e-9)
    if np.abs(mix).max() < 1e-4: print(f'{os.path.basename(f)}: silent'); continue
    b1 = np.abs(np.diff(mix, axis=0)).max(); L, R = (np.sqrt(np.mean(fx[:, k] ** 2)) for k in (0, 1))
    print(f"{os.path.basename(f)}: {len(x)/sr:.0f}s  peak {db(pk).max():.2f} dBFS, samples at the soft ceiling {near.mean()*100:.2f}%, at full scale {(np.abs(mix) >= .999).sum()}  largest step {b1:.2f}")
    print(f"   loudness: whole mix {e(a):.1f} LUFS (loudest .4 s {a.max():.1f}), music {e(b):.1f}, effects {e(c):.1f} (quietest .4 s {np.percentile(c, 5):.1f}, loudest {c.max():.1f}); effects left/right {db(L)-db(R):+.1f} dB, crest {db(np.abs(mix).max()) - db(np.sqrt(np.mean(mix**2))):.1f} dB")
    s = np.abs(np.fft.rfft(fx.mean(1))) ** 2; q = np.fft.rfftfreq(len(fx), 1 / sr); print('   effects spectrum % <120 | 120-400 | 400-2k | 2-6k | >6k:', ' '.join(f'{s[(q >= u) & (q < v)].sum() / s.sum() * 100:.0f}' for u, v in ((0, 120), (120, 400), (400, 2000), (2000, 6000), (6000, 1e6))))
