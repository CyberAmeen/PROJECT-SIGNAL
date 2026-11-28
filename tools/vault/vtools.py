"""Vault build helpers: locate a phrase on a PDF page (text layer, else tesseract OCR) and render pages to WebP."""
import re, subprocess, html, os, json, base64, io
from PIL import Image, ImageFilter
N = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

def page_count(pdf):
    o = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    return int(re.search(r'Pages:\s+(\d+)', o).group(1))

def words_pdf(pdf, p):
    h = subprocess.run(['pdftotext', '-bbox-layout', '-f', str(p), '-l', str(p), pdf, '-'], capture_output=True, text=True).stdout
    m = re.search(r'<page width="([\d.]+)" height="([\d.]+)"', h)
    if not m: return None
    W, H = float(m.group(1)), float(m.group(2)); lines = []
    for ln in re.findall(r'<line[^>]*>(.*?)</line>', h, re.S):
        ws = [(float(a)/W, float(b)/H, float(c)/W, float(d)/H, html.unescape(t)) for a, b, c, d, t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', ln)]
        if ws: lines.append(ws)
    return lines

def words_ocr(img):
    """tesseract TSV → lines of normalized word boxes"""
    tmp = '/tmp/_ocr.png'; img.save(tmp)
    o = subprocess.run(['tesseract', tmp, '-', '--psm', '3', 'tsv'], capture_output=True, text=True).stdout.splitlines()
    W, H = img.size; L = {}
    for r in o[1:]:
        c = r.split('\t')
        if len(c) < 12 or not c[11].strip() or float(c[10]) < 20: continue
        k = (c[2], c[3], c[4]); x, y, w, h = map(int, c[6:10])
        L.setdefault(k, []).append((x/W, y/H, (x+w)/W, (y+h)/H, c[11]))
    return [v for k, v in sorted(L.items(), key=lambda kv: (int(kv[0][0]), int(kv[0][1]), int(kv[0][2])))]

def render(pdf, p, dpi=150):
    base = f'/tmp/_r_{os.path.basename(pdf)}_{p}_{dpi}'
    if not os.path.exists(base + '.png'):
        subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(p), '-l', str(p), '-singlefile', '-png', pdf, base], check=True)
    return Image.open(base + '.png').convert('RGB')

def find(lines, phrase):
    """bbox of the line(s) holding phrase; phrase may span consecutive lines"""
    target = N(phrase); flat = [(i, j, w) for i, ln in enumerate(lines) for j, w in enumerate(ln)]
    s = ''.join(N(w[4]) for _, _, w in flat); idx = []
    for k, (i, j, w) in enumerate(flat): idx += [k] * len(N(w[4]))
    pos = s.find(target)
    if pos < 0: return None
    ks = idx[pos:pos + len(target)]; li = sorted({flat[k][0] for k in ks})
    return li

_cache = {}
def lines_for(pdf, p, ocr=False):
    k = (pdf, p, ocr)
    if k not in _cache:
        L = None if ocr else words_pdf(pdf, p)
        if not L or sum(len(l) for l in L) < 15: L = words_ocr(render(pdf, p, 200))
        _cache[k] = L
    return _cache[k]

def locate(pdf, start, end=None, pages=None, ocr=False):
    """highlight box: from the line holding `start` through the line holding `end` (full line widths)"""
    pages = pages or range(1, page_count(pdf) + 1)
    for p in pages:
        L = lines_for(pdf, p, ocr)
        a = find(L, start)
        if not a: continue
        b = find(L, end) if end else a
        if not b: b = a
        rng = range(min(a), max(b) + 1); ws = [w for i in rng for w in L[i]]
        return p, [round(min(w[0] for w in ws) - .006, 4), round(min(w[1] for w in ws) - .004, 4), round(max(w[2] for w in ws) + .006, 4), round(max(w[3] for w in ws) + .004, 4)], ' '.join(w[4] for w in ws)
    return None, None, None

def save_page(img, out_base, widths=(900, 1600)):
    os.makedirs(os.path.dirname(out_base), exist_ok=True); res = {}
    for w in widths:
        im = img if img.width <= w else img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
        im.save(f'{out_base}-{w}.webp', 'WEBP', quality=72 if w > 1000 else 76, method=6)
    lq = img.resize((24, round(img.height * 24 / img.width))).filter(ImageFilter.GaussianBlur(0.6)); b = io.BytesIO(); lq.save(b, 'WEBP', quality=40)
    return {'w': img.width, 'h': img.height, 'lq': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()}
