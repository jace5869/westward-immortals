"""Turns the drawn sounds (tools/sound.sh bench) into godot/sound/<name>.<k>.ogg, each at its own loudness, and copies the music the first arena needs.
   python3 godot/tools/sounds.py"""
import json, os, re, subprocess, sys, wave, glob
import numpy as np
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); S = R + '/shots/snd'; O = R + '/godot/sound'; J = json.load(open(R + '/godot/data/names.json'))['sfx']; n = 0
def read(p):
    b = open(p, 'rb').read(); sr = int.from_bytes(b[24:28], 'little'); return sr, np.frombuffer(b[44:], np.float32)
for p in sorted(glob.glob(S + '/*.wav')):
    m = re.match(r'(.+)\.(\d)\.wav$', os.path.basename(p)); name, k = m[1], m[2]
    if name.startswith(('amb_', 'bed_', 'swell_', 'step_')) and name not in ('bed_terrace', 'amb_farbell', 'amb_crane', 'amb_eaves', 'step_stone', 'step_grass') or name.startswith('cry_') and name != 'cry_terrace': continue
    sr, x = read(p); w = int(sr * .05); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same').max() + 1e-12) if len(x) < sr * 5 else np.sqrt((x * x).mean() + 1e-12)
    db = -37 if name.startswith('bed_') else J.get(name, {}).get('db', -24) + 6; y = np.clip(x * 10 ** (db / 20) / e, -.98, .98); q = '3' if name.startswith('bed_') else '4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', q, f'{O}/{name}.{k}.ogg'], input=y.astype(np.float32).tobytes(), check=True); n += 1
for f in ('a_terrace', 'a_boss', 'battle', 'sting', 'win', 'lose', 'sage'): subprocess.run(['cp', f'{R}/assets/music/{f}.mp3', f'{R}/godot/music/'], check=True)
print(n, 'sounds'); 
