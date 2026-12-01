"""Buat file suara MP3 per kalimat dengan Piper (id_ID-news_tts-medium).
Nama file = hash FNV-1a 32-bit dari teks kalimat (sama persis dengan js/voice.js).
Hanya kalimat yang belum punya file yang dibuat, jadi aman dijalankan ulang setelah dialog diubah.
pemakaian: python vo_gen.py vo_lines.json <folder audio/vo> <file js/vo-list.js> <model.onnx>
"""
import io, os, re, sys, json
import numpy as np, lameenc
from piper import PiperVoice, SynthesisConfig

lines_f, out_dir, list_js, model = sys.argv[1:5]
os.makedirs(out_dir, exist_ok=True)

def fnv(t):
    h = 0x811c9dc5
    b = t.encode('utf-16-le')
    for k in range(0, len(b), 2):
        h ^= b[k] | (b[k + 1] << 8)
        h = (h * 0x01000193) & 0xffffffff
    return '%08x' % h

def speech(t):
    t = re.sub(r'^[A-Z][\w ]{0,14}:\s+', '', t)          # "Teman Leia: ..." -> "..."
    t = t.replace('&', ' dan ').replace('’', "'").replace('…', '...')
    t = re.sub(r'\bSA\b', 'es a', t)
    t = re.sub(r'[“”"]', '', t)
    return re.sub(r'\s+', ' ', t).strip()

voice = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=1.05, noise_scale=0.6, noise_w_scale=0.8)
sr = voice.config.sample_rate
data = json.load(io.open(lines_f, encoding='utf-8'))
keys, made = [], 0
for d in data:
    k = fnv(d['t']); keys.append(k)
    f = os.path.join(out_dir, k + '.mp3')
    if os.path.exists(f): continue
    pcm = b''.join(c.audio_int16_bytes for c in voice.synthesize(speech(d['t']), syn_config=cfg))
    a = np.frombuffer(pcm, dtype=np.int16)
    a = np.concatenate([np.zeros(int(sr * .05), np.int16), a, np.zeros(int(sr * .15), np.int16)])
    enc = lameenc.Encoder(); enc.set_bit_rate(40); enc.set_in_sample_rate(sr); enc.set_channels(1); enc.set_quality(2)
    io.open(f, 'wb').write(enc.encode(a.tobytes()) + enc.flush()); made += 1
# buang file lama yang kalimatnya sudah tidak dipakai
live = set(keys)
for fn in os.listdir(out_dir):
    if fn.endswith('.mp3') and fn[:-4] not in live: os.remove(os.path.join(out_dir, fn))
io.open(list_js, 'w', encoding='utf-8', newline='\n').write(
    '/* dibuat otomatis oleh vo_gen.py: daftar kalimat yang punya file suara */\nwindow.VO_LIST=' + json.dumps(sorted(live)) + ';\n')
print('dibuat', made, 'total', len(live))
