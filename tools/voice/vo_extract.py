"""Kumpulkan semua kalimat dialog dari js/script1.js dan js/script2.js -> vo_lines.json"""
import io, re, json, sys
import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js') + os.sep
LIT = r"'((?:[^'\\\n]|\\.)*)'"

def unesc(s):
    return re.sub(r"\\(u[0-9a-fA-F]{4}|.)", lambda m: chr(int(m.group(1)[1:], 16)) if m.group(1)[0] == 'u' and len(m.group(1)) == 5 else m.group(1), s)

lines = {}
def add(t, src):
    t = unesc(t).strip()
    if len(t) < 2 or '<' in t or '{' in t: return
    lines.setdefault(t, src)

for fn in ('script1.js', 'script2.js'):
    s = io.open(ROOT + fn, encoding='utf-8').read()
    # pasangan [who,'teks']
    for m in re.finditer(r"\['(host|zoe|leia|rian|teman|friend)'\s*,\s*" + LIT + r"\]", s):
        add(m.group(2), fn)
    # say('who','teks') / say('who', a?'x':'y')
    for m in re.finditer(r"\.say\('(?:host|zoe|leia|rian)'\s*,([^;\n]*?)\)\s*[;,}]", s):
        for l in re.finditer(LIT, m.group(1)):
            if ' ' in l.group(1): add(l.group(1), fn)
    # field umpan balik yang diucapkan host
    for m in re.finditer(r"\b(ok|no|fn|fb|intro):" + LIT, s):
        add(m.group(2), fn)
    # argumen penutup pickList
    for m in re.finditer(r"pickList\([^;]*?," + LIT + r"\);", s):
        add(m.group(1), fn)
    # konstanta umpan balik, mis. const QOK='...', QNO='...'
    for m in re.finditer(r"([A-Z][A-Z0-9_]*)=" + LIT, s):
        if ' ' in m.group(2): add(m.group(2), fn)
    # say('...') di dalam SPECS (host)
    for m in re.finditer(r"\bsay\(" + LIT + r"\)", s):
        add(m.group(1), fn)

# tampilan baru (v2): balon bicara karakter
V2 = os.path.join(ROOT, '..', 'v2') + os.sep
for fn in ('data.js', 'v2.js'):
    if not os.path.exists(V2 + fn): continue
    s = io.open(V2 + fn, encoding='utf-8').read()
    for m in re.finditer(r"\b(say|ok):" + LIT, s):
        add(m.group(2), 'v2/' + fn)
    for m in re.finditer(r"speak\('(?:host|zoe|leia|rian)'\s*," + LIT, s):
        add(m.group(1), 'v2/' + fn)

# kalimat sapaan tanpa nama siswa (nama dibuang saat diputar)
add('Selamat datang di Shop & Drive! Hari ini kamu berperan sebagai Customer Service.', 'manual')
out = [{'t': t, 'src': src} for t, src in lines.items()]
json.dump(out, io.open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'kalimat')
