"""The app's icon from the game's own drawing (the road into the evening sun behind three towers): python3 icon.py. Needs cairosvg; run again only when the drawing changes."""
import os, cairosvg
res = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'src', 'main', 'res')
shop = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'magaza')
ART = '''<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f5e"/><stop offset=".45" stop-color="#b8475a"/><stop offset=".72" stop-color="#ff9a4a"/><stop offset="1" stop-color="#ffc36b"/></linearGradient><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1f35"/><stop offset=".55" stop-color="#2d3352"/><stop offset="1" stop-color="#e4572e"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a3c"/><stop offset="1" stop-color="#171c26"/></linearGradient></defs>
<rect x="-200" y="-200" width="912" height="912" fill="url(#s)"/><circle cx="256" cy="286" r="92" fill="#fff0cf"/><circle cx="256" cy="286" r="128" fill="#ffe0a0" opacity=".28"/>
<path d="M150 322C128 262 140 196 178 148C182 196 214 226 208 322Z" fill="url(#t)"/><path d="M226 322C206 250 224 168 274 108C276 176 312 226 298 322Z" fill="url(#t)"/><path d="M316 322C302 270 322 214 362 176C362 222 388 262 372 322Z" fill="url(#t)"/>
<rect x="-200" y="318" width="912" height="500" fill="#20242f"/><path d="M236 318H276L604 818H-92Z" fill="url(#r)"/><path d="M236 318L-92 818H-58L240 318ZM276 318L604 818H570L272 318Z" fill="#fff6e6"/><path d="M254 334H258L260 358H252ZM250 374H262L265 412H247ZM244 434H268L274 500H238ZM234 530H278L286 600H226Z" fill="#fff6e6"/>'''
MONO = '''<path d="M150 322C128 262 140 196 178 148C182 196 214 226 208 322Z"/><path d="M226 322C206 250 224 168 274 108C276 176 312 226 298 322Z"/><path d="M316 322C302 270 322 214 362 176C362 222 388 262 372 322Z"/>'''
def svg(px, k, clip=''):
    m = (512 - 512 / k) / 2; w = 512 / k; c = f'<clipPath id="c">{clip}</clipPath>' if clip else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{px}" height="{px}" viewBox="{m} {m} {w} {w}">{c}<g{" clip-path=" + chr(34) + "url(#c)" + chr(34) if clip else ""}>{ART}</g></svg>'
def png(text, path): os.makedirs(os.path.dirname(path), exist_ok=True); cairosvg.svg2png(bytestring=text.encode(), write_to=path)
# foreground of the adaptive icon: 108 dp, of which the phone shows the middle 66 to 72 dp
for d, f in {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}.items(): png(svg(int(108 * f), .56), f'{res}/mipmap-{d}/ic_on.png')
# the store's icon: 512 x 512, full square, Google rounds the corners itself
png(svg(512, 1), f'{shop}/ikon-512.png')
