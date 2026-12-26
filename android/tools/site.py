"""Puts the game into the app: python3 -I site.py <top of the repository> <out>
The files of the web version are taken as they are. Only index.html gets the few lines below; each must be found exactly once, otherwise the build stops,
so that a later version of the game can't lose one of them unseen."""
import os, shutil, sys

top, out = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
LEAVE = {'.git', '.github', 'android', '.nojekyll', 'README.md', '.gitignore'}

PATCH = [
    # the phone side of the page, before everything else
    ('<script src="./parts.js"></script>', '<script src="./android.js"></script>\n<script src="./parts.js"></script>'),
    # the FPS test holds the automatic quality still while it measures
    ('window.__game = { VKIND,', 'window.__game = { pace, VKIND,'),
]

# The letter ı lies in the font's first file, but the page looks for it in the second and so draws it with another font. Left alone once the game itself has this right.
LETTER = [('unicode-range:U+0000-00FF,U+2000', 'unicode-range:U+0000-00FF,U+0131,U+2000'), ('unicode-range:U+0100-02BA', 'unicode-range:U+0100-0130,U+0132-02BA')]

if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(out)
for n in sorted(os.listdir(top)):
    if n in LEAVE: continue
    s, d = os.path.join(top, n), os.path.join(out, n)
    if os.path.isdir(s): shutil.copytree(s, d)
    else: shutil.copy2(s, d)

p = os.path.join(out, 'index.html')
t = open(p, encoding='utf-8').read()
for a, b in PATCH:
    if t.count(a) != 1: sys.exit(f'site.py: found {t.count(a)} times instead of once: {a[:60]}')
    t = t.replace(a, b)
if 'U+0131' not in t:
    for a, b in LETTER: t = t.replace(a, b)
open(p, 'w', encoding='utf-8', newline='\n').write(t)
for n in os.listdir(os.path.join(here, '..', 'overlay')): shutil.copy2(os.path.join(here, '..', 'overlay', n), os.path.join(out, n))

# nothing outside the app may be needed to start: the only foreign addresses are links and the database
size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(out) for f in fs)
bad = [os.path.relpath(os.path.join(r, f), out) for r, _, fs in os.walk(out) for f in fs if f.startswith(('.', '_')) or f.endswith('.gz')]
if bad: sys.exit('site.py: Android leaves these files out of an app: ' + ', '.join(bad[:5]))
print(f'site: {sum(len(f) for _, _, f in os.walk(out))} files, {size / 1e6:.1f} MB')
