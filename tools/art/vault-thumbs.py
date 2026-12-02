#!/usr/bin/env python3
"""PROJECT SIGNAL — Vault list thumbnails (ART DIRECTOR). For every Vault file with scanned pages, writes
vault/<id>/p0-160.webp: the first page, 160 px wide, unaltered apart from the resize (real records are never
tinted or distressed — Art Bible §6). Run from the repo root: python3 tools/art/vault-thumbs.py"""
import os, glob
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
n = b = 0
for src in sorted(glob.glob(os.path.join(ROOT, 'vault', '*', 'p0-900.webp'))):
    out = src.replace('p0-900.webp', 'p0-160.webp')
    im = Image.open(src).convert('RGB'); im.thumbnail((160, 400), Image.LANCZOS)
    im.save(out, 'WEBP', quality=70, method=6); n += 1; b += os.path.getsize(out)
print(n, 'thumbnails,', b // 1024, 'KB total')
