"""Writes sw.js: lists every app file so the whole app works without internet, with a new version when anything changed.
Run it before every push:  python tools_make_sw.py"""
import glob, hashlib, json, os

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
code = ['index.html', 'manifest.json'] + sorted(glob.glob('css/*.css') + glob.glob('js/**/*.js', recursive=True))
media = sorted(glob.glob('assets/**/*.*', recursive=True))
code, media = ([p.replace(os.sep, '/') for p in x] for x in (code, media))

def data(p):
    raw = open(p, 'rb').read()
    return raw if p.startswith('assets/') else raw.replace(b'\r\n', b'\n')

def digest(paths):
    h = hashlib.sha256()
    for p in paths:
        h.update(p.encode() + data(p))
    return h.hexdigest()[:10]

prints = {'./' + p: hashlib.sha256(data(p)).hexdigest()[:8] for p in media}
# Media prints count too, so a new picture alone also makes a new version.
version = hashlib.sha256((digest(code + ['sw.template.js']) + json.dumps(prints)).encode()).hexdigest()[:10]
out = open('sw.template.js', encoding='utf-8').read()
out = out.replace('__CODE_VERSION__', version)
out = out.replace('__CODE__', json.dumps(['./' + p for p in code], indent=2)).replace('__MEDIA__', json.dumps(prints, indent=2))
open('sw.js', 'w', encoding='utf-8', newline='\n').write(out)
print(len(code), 'code files,', len(media), 'pictures and sounds')
