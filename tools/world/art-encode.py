# Encodes the PNGs made by art-raster.mjs into data/world/img/<id>-960.webp. Usage: python3 tools/world/art-encode.py <work dir>
import sys, os, glob
from PIL import Image
OUT = 'data/world/img'; os.makedirs(OUT, exist_ok=True); n = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    Image.open(f).convert('RGB').resize((960, 600), Image.LANCZOS).save(f"{OUT}/{os.path.basename(f)[:-4]}-960.webp", 'WEBP', quality=82, method=5); n += 1
print(n, 'images written to', OUT)
