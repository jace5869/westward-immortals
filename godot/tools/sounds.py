"""Turns the drawn sounds (tools/sound.sh bench) into godot/sound/<name>.<k>.ogg, each at its own loudness, and copies the music.
   python3 godot/tools/sounds.py                  all of them (every file changes: the encoder does not write the same bytes twice)
   python3 godot/tools/sounds.py cutin warn       only these, for a sound that is new or was drawn again"""
import json, os, re, subprocess, sys, wave, glob
import numpy as np
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); S = R + '/shots/snd'; O = R + '/godot/sound'; J = json.load(open(R + '/godot/data/names.json'))['sfx']; n = 0
def read(p):
    b = open(p, 'rb').read(); sr = int.from_bytes(b[24:28], 'little'); return sr, np.frombuffer(b[44:], np.float32)
for p in sorted(glob.glob(S + '/*.wav')):
    m = re.match(r'(.+)\.(\d)\.wav$', os.path.basename(p)); name, k = m[1], m[2]
    if sys.argv[1:] and name not in sys.argv[1:]: continue
    sr, x = read(p); w = int(sr * .05); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same').max() + 1e-12) if len(x) < sr * 5 else np.sqrt((x * x).mean() + 1e-12)
    db = -37 if name.startswith(('bed_', 'swell_')) else J.get(name, {}).get('db', -24) + 6; y = np.clip(x * 10 ** (db / 20) / e, -.98, .98); q = '2' if name.startswith(('bed_', 'swell_')) else '4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', q, f'{O}/{name}.{k}.ogg'], input=y.astype(np.float32).tobytes(), check=True); n += 1
for f in ['battle', 'sting', 'win', 'lose', 'vibes'] + [os.path.basename(q)[:-4] for q in glob.glob(R + '/assets/music/a_*.mp3') + glob.glob(R + '/assets/music/u_*.mp3')]: subprocess.run(['cp', f'{R}/assets/music/{f}.mp3', f'{R}/godot/music/'], check=True)
print(n, 'sounds'); 
