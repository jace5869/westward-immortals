# python3 tools/sound-measure.py shots/snd [filter]  : level, spectrum and decay of every .wav a bench drew; with a filter it also draws spectrograms (sheet.png)
import sys, glob, os, re, json, numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, stft
def kw(x, sr):  # ITU-R BS.1770 weighting
    def shelf(f0, G, Q):
        K = np.tan(np.pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** .4996667; a0 = 1 + K / Q + K * K
        return [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    def hp(f0, Q):
        K = np.tan(np.pi * f0 / sr); a0 = 1 + K / Q + K * K; return [1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    for b, a in (shelf(1681.97, 3.99984, .7071752), hp(38.1355, .5003270)): x = lfilter(b, a, x, axis=0)
    return x
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
def rms(x, w, h): n = max(1, (len(x) - w) // h + 1); return np.array([np.sqrt(np.mean(x[i * h:i * h + w] ** 2)) for i in range(n)])
def lufs(x, sr, win=.4):  # loudest window, mono or stereo
    y = kw(x, sr); y = y[:, None] if y.ndim == 1 else y; w = min(len(y), int(win * sr)); h = max(1, w // 4); e = max(np.sum(np.mean(y[i:i + w] ** 2, 0)) for i in range(0, max(1, len(y) - w + 1), h)); return -.691 + 10 * np.log10(e + 1e-12)
if __name__ == '__main__':
    d = sys.argv[1]; r = re.compile(sys.argv[2] if len(sys.argv) > 2 else '.'); F = [f for f in sorted(glob.glob(d + '/*.wav')) if r.search(os.path.basename(f))]; J = json.load(open(d + '/bench.json')) if os.path.exists(d + '/bench.json') else {}
    print(f"{'sound':20}{'sec':>5}{'ms':>6}{'peak':>7}{'LUFS':>7}{'t.pk':>6}{'T-20':>6}{'T-40':>6}{'end':>6}{'Hz':>6} | <120 -400 -2k  -6k  >6k  % of energy"); rows = []
    for f in F:
        n = os.path.basename(f)[:-4]; sr, x = wavfile.read(f); x = x.astype(float); w = int(.01 * sr); e = db(rms(x, w, w)); pk = int(e.argmax()); after = e[pk:]
        t = lambda k: next((i * .01 for i in range(len(after)) if (after[i:] < after[0] - k).all()), 9.99); S = np.abs(np.fft.rfft(x)) ** 2; q = np.fft.rfftfreq(len(x), 1 / sr); B = [S[(q >= a) & (q < b)].sum() / S.sum() * 100 for a, b in ((0, 120), (120, 400), (400, 2000), (2000, 6000), (6000, 1e6))]
        i = J.get(n.rsplit('.', 1)[0], {}); seam = abs(x[0] - x[-1]) / (np.abs(np.diff(x)).max() + 1e-9) if i.get('loop') else 0
        print(f"{n:20}{len(x)/sr:5.1f}{i.get('ms',0)/max(1,i.get('n',1)):6.0f}{db(np.abs(x).max()):7.1f}{lufs(x, sr):7.1f}{pk*.01:6.2f}{t(20):6.2f}{t(40):6.2f}{e[-5]-e.max():6.0f}{(q*S).sum()/S.sum():6.0f} |" + ''.join(f'{b:5.0f}' for b in B) + (f'  seam {seam:.2f}' if i.get('loop') else ''))
    if len(sys.argv) > 2:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; F = F[:24]; c = min(4, len(F)); R = -(-len(F) // c); fig, ax = plt.subplots(R, c, figsize=(5 * c, 2.7 * R), squeeze=False); [a.axis('off') for a in ax.flat]
        for a, f in zip(ax.flat, F):
            sr, x = wavfile.read(f); q, t, Z = stft(x, sr, nperseg=2048 if len(x) > sr * .5 else 512, noverlap=1536 if len(x) > sr * .5 else 448); a.axis('on'); D = db(np.abs(Z)); a.pcolormesh(t, q, D, vmin=D.max() - 75, vmax=D.max(), cmap='magma', shading='auto'); a.set_yscale('symlog', linthresh=200); a.set_ylim(20, min(sr / 2, 16000)); a.set_title(os.path.basename(f)[:-4], fontsize=9); a.set_yticks([50, 100, 200, 500, 1000, 2000, 5000, 10000], ['50', '100', '200', '500', '1k', '2k', '5k', '10k'], fontsize=6)
        plt.tight_layout(); plt.savefig(d + '/sheet.png', dpi=60); print(d + '/sheet.png')
