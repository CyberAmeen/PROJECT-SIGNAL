#!/usr/bin/env python3
"""PROJECT SIGNAL brand kit — "BEACON".
A broken orbit ring with a four-point spark at its core; a signal leaves through the gap. Custom chamfered stroke wordmark.
Writes app/emblem.svg, icon.svg, every app/*.png icon size, and the iOS launch screens. Needs rsvg-convert and Pillow.
Run from the repo root:  python3 tools/brand/build.py"""
import math, os, subprocess, io
from PIL import Image

OUT = 'app'
GRAD = ('<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="220" y1="840" x2="820" y2="220">'
        '<stop offset="0" stop-color="#8b6cff"/><stop offset=".48" stop-color="#78e8ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>')
GLOW = ('<filter id="glow" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="{s}" result="b"/>'
        '<feColorMatrix in="b" type="matrix" values="0 0 0 0 .42  0 0 0 0 .88  0 0 0 0 1  0 0 0 {a} 0" result="c"/>'
        '<feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
BG = ('<radialGradient id="bg" cx="50%" cy="40%" r="78%"><stop offset="0" stop-color="#0c1934"/><stop offset=".55" stop-color="#050b1a"/><stop offset="1" stop-color="#010309"/></radialGradient>'
      '<radialGradient id="au1" cx="18%" cy="14%" r="62%"><stop offset="0" stop-color="#14e0cc" stop-opacity=".30"/><stop offset="1" stop-color="#14e0cc" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="au2" cx="88%" cy="90%" r="66%"><stop offset="0" stop-color="#8a5cff" stop-opacity=".40"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>')

def arc(cx, cy, r, a0, a1):
    p = lambda a: (cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a)))
    (x0, y0), (x1, y1) = p(a0), p(a1); large = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{x0:.1f} {y0:.1f}A{r} {r} 0 {large} 0 {x1:.1f} {y1:.1f}'

def spark(cx, cy, R, w, R2, w2):
    pts = []
    for k in range(8):
        a = math.radians(90 - k * 45); rr = R if k % 2 == 0 else R2
        pts.append((cx + rr * math.cos(a), cy - rr * math.sin(a)))
        b = math.radians(90 - k * 45 - 22.5); ww = (w if k % 2 == 0 else w2)
        pts.append((cx + ww * math.cos(b), cy - ww * math.sin(b)))
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'

C = (482, 545)  # ring centre: puts the whole mark (ring + outgoing arcs) on the optical centre of the square

def glyph(simple=False, mono=None):
    """The BEACON mark in a 1024 box. simple=True: favicon cut (fewer, heavier parts). mono: a flat colour (badge)."""
    cx, cy = C; st = mono or 'url(#g)'; fl = mono or 'url(#g)'
    if simple:
        return (f'<g fill="none" stroke="{st}" stroke-linecap="round"><path d="{arc(cx, cy, 255, 70, 380)}" stroke-width="88"/>'
                f'<path d="{arc(cx, cy, 395, 30, 60)}" stroke-width="70"/></g>'
                f'<path d="{spark(cx, cy, 175, 46, 0, 46)}" fill="{fl}"/>')
    g = f'<g fill="none" stroke="{st}" stroke-linecap="round">'
    g += f'<path d="{arc(cx, cy, 250, 68, 382)}" stroke-width="44"/>'
    if not mono:
        g += f'<path d="{arc(cx, cy, 196, 110, 340)}" stroke-width="5" opacity=".45"/>'
        g += ''.join(f'<path d="M{cx + 292 * math.cos(math.radians(a)):.1f} {cy - 292 * math.sin(math.radians(a)):.1f}L{cx + 318 * math.cos(math.radians(a)):.1f} {cy - 318 * math.sin(math.radians(a)):.1f}" stroke-width="8" opacity=".55"/>' for a in (135, 180, 225, 270, 315))
    for r, w, s, o in ((318, 16, 34, 1), (382, 13, 28, .78), (446, 10, 22, .52)):
        g += f'<path d="{arc(cx, cy, r, 45 - w, 45 + w)}" stroke-width="{s}" opacity="{1 if mono else o}"/>'
    g += '</g>'
    g += f'<path d="{spark(cx, cy, 168, 22, 64, 22)}" fill="{fl}"/>'
    if not mono:
        g += f'<circle cx="{cx}" cy="{cy}" r="17" fill="#fff"/>'
    return g

def background(w=1024, h=1024, stars=60, seed=7):
    import random; rnd = random.Random(seed)
    s = f'<rect width="{w}" height="{h}" fill="url(#bg)"/><rect width="{w}" height="{h}" fill="url(#au1)"/><rect width="{w}" height="{h}" fill="url(#au2)"/>'
    for _ in range(stars):
        x, y, r, o = rnd.random() * w, rnd.random() * h, .8 + rnd.random() * 1.8 * (w / 1024), .25 + rnd.random() * .6
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="#dfeaff" opacity="{o:.2f}"/>'
    return s

def svg(body, w=1024, h=1024, glow=None, extra=''):
    d = '<defs>' + GRAD + BG + (GLOW.format(s=glow[0], a=glow[1]) if glow else '') + extra + '</defs>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{d}{body}</svg>'

# ---------- custom wordmark: chamfered strokes on a 6×10 grid ----------
L = {
 'P': 'M0 10V0H4.5L6 1.5V4L4.5 5.5H0', 'R': 'M0 10V0H4.5L6 1.5V4L4.5 5.5H0M3.2 5.5L6 10', 'O': 'M1.5 0H4.5L6 1.5V8.5L4.5 10H1.5L0 8.5V1.5Z',
 'J': 'M1.5 0H6V8.5L4.5 10H1.5L0 8.5V7', 'E': 'M6 0H0V10H6M0 5H4.5', 'C': 'M6 0H1.5L0 1.5V8.5L1.5 10H6', 'T': 'M0 0H6M3 0V10',
 'S': 'M6 0H1.5L0 1.5V3.5L1.5 5H4.5L6 6.5V8.5L4.5 10H0', 'I': 'M0 0V10', 'G': 'M6 0H1.5L0 1.5V8.5L1.5 10H4.5L6 8.5V5.5H3.5',
 'N': 'M0 10V0L6 10V0', 'A': 'M0 10V3L3 0L6 3V10M0 6.2H6', 'L': 'M0 0V10H6', 'B': 'M0 0H4.5L6 1.5V3.5L4.5 5H0M4.5 5L6 6.5V8.5L4.5 10H0V0',
 'D': 'M0 0H4L6 2V8L4 10H0Z', 'K': 'M0 0V10M6 0L0 6M2.2 4.4L6 10', 'M': 'M0 10V0L3 4.2L6 0V10', 'V': 'M0 0L3 10L6 0', 'W': 'M0 0L1.5 10L3 5L4.5 10L6 0',
 'U': 'M0 0V8.5L1.5 10H4.5L6 8.5V0', 'H': 'M0 0V10M6 0V10M0 5H6', 'F': 'M6 0H0V10M0 5H4.5', 'Y': 'M0 0L3 4.5L6 0M3 4.5V10', '/': 'M5.5 0L.5 10',
}
WID = {'I': 0, ' ': 3.5, '.': 1}
def word(text, x, y, cap, track=2.4, sw=1.15, stroke='url(#wm)', anchor='middle'):
    u = cap / 10; adv = lambda ch: (WID.get(ch, 6) + track)
    total = sum(adv(c) for c in text) - track
    x0 = x - total * u / 2 if anchor == 'middle' else x
    out, cx = [], x0
    for ch in text:
        if ch == '.': out.append(f'<rect x="{cx:.1f}" y="{y + 8.6 * u:.1f}" width="{1.4 * u:.1f}" height="{1.4 * u:.1f}" fill="#78e8ff"/>')
        elif ch in L: out.append(f'<path transform="translate({cx:.1f} {y:.1f}) scale({u:.3f})" d="{L[ch]}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="miter" stroke-miterlimit="1.6" stroke-linecap="square"/>')
        cx += adv(ch) * u
    return ''.join(out), total * u

def render(svg_text, path, w, h):
    p = subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h), '-f', 'png'], input=svg_text.encode(), capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(p))
    if path.endswith('.jpg'): im.convert('RGB').save(path, quality=90, optimize=True, progressive=True)
    else: im.save(path, optimize=True)

def main():
    os.makedirs(OUT, exist_ok=True)
    # emblem: transparent glyph for in-app use (launch overlay, Agent File, install hint)
    open(f'{OUT}/emblem.svg', 'w').write(svg(f'<g filter="url(#glow)">{glyph()}</g>', glow=(12, .7)))
    # app icon (full bleed; iOS and Android apply their own masks)
    icon = svg(background() + f'<g transform="translate(512 512) scale(.9) translate(-512 -512)"><g filter="url(#glow)">{glyph()}</g></g>', glow=(14, .75))
    for s in (1024, 512, 192, 180, 167, 152, 120): render(icon, f'{OUT}/icon-{s}.png', s, s)
    # maskable: the mark inside the 80% safe circle
    mask = svg(background() + f'<g transform="translate(512 512) scale(.74) translate(-512 -512)"><g filter="url(#glow)">{glyph()}</g></g>', glow=(14, .75))
    for s in (512, 192): render(mask, f'{OUT}/icon-maskable-{s}.png', s, s)
    # favicon + SVG icon: the heavy, simplified cut so it survives at 16 px
    fav = svg('<rect width="1024" height="1024" rx="230" fill="url(#bg)"/><rect width="1024" height="1024" rx="230" fill="url(#au2)"/>' + glyph(simple=True))
    open('icon.svg', 'w').write(fav)
    for s in (32, 16): render(fav, f'{OUT}/favicon-{s}.png', s, s)
    # notification badge: white silhouette on transparent (Android tints it)
    render(svg(glyph(mono='#ffffff')), f'{OUT}/badge-96.png', 96, 96)
    # launch screens: mark + custom wordmark
    sizes = [(1320, 2868), (1290, 2796), (1260, 2736), (1206, 2622), (1179, 2556), (1170, 2532), (1284, 2778), (1125, 2436), (1242, 2688), (828, 1792), (750, 1334)]
    wm = '<linearGradient id="wm" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d9f8ff"/><stop offset="1" stop-color="#9fe8ff"/></linearGradient>'
    for W, H in sizes:
        k = W / 1170; em = W * .5
        body = background(W, H, stars=140, seed=W)
        body += f'<g transform="translate({(W - em) / 2:.1f} {H * .3 - em / 2:.1f}) scale({em / 1024:.4f})"><g filter="url(#glow)">{glyph()}</g></g>'
        kick, _ = word('COMMANDER BEAN / OBSERVATION NETWORK', W / 2, H * .5, 22 * k, track=3.2, sw=1.3, stroke='#7fd8e8')
        title, tw = word('PROJECT SIGNAL.', W / 2, H * .5 + 56 * k, 92 * k, track=2.3, sw=1.7, stroke='#effcff')
        foot, _ = word('ESTABLISHING UPLINK', W / 2, H * .9, 20 * k, track=3.6, sw=1.3, stroke='#6fa9b8')
        body += kick + title + foot
        body += f'<rect x="{W / 2 - 120 * k:.1f}" y="{H * .5 + 190 * k:.1f}" width="{240 * k:.1f}" height="{2 * k:.1f}" fill="url(#g)" opacity=".7"/>'
        render(svg(body, W, H, glow=(14, .75), extra=wm), f'{OUT}/splash/launch-{W}x{H}.jpg', W, H)
    # brand sheet for review (not shipped)
    return icon

if __name__ == '__main__':
    main(); print('brand kit written')
