"""Pecah logo ZARS jadi 4 lapis (merah, oranye, RS, my.id) agar bisa dianimasikan. Warna & bentuk asli tidak diubah."""
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(__file__).resolve().parent.parent / "public" / "brand"
im = np.array(Image.open(D / "logo-zars.png").convert("RGBA")).astype(int)
h, w = im.shape[:2]; r, g, b, a = [im[..., i] for i in range(4)]
xx = np.arange(w)[None, :].repeat(h, 0)
warna = (r > 150) & (b < 120)
merah, oranye = warna & (g < 90), warna & (g >= 90)
def simpan(nama, m):
    o = im.copy(); o[..., 3] = np.where(m, a, 0); Image.fromarray(o.astype("uint8")).save(D / nama)
    ys, xs = np.where((o[..., 3] > 40)); print(nama, "kotak:", xs.min(), ys.min(), xs.max(), ys.max())
mark = xx < 255
# piksel tepi (campuran) ikut warna terdekat
d_m = abs(r-230)+abs(g-33)+abs(b-41); d_o = abs(r-242)+abs(g-137)+abs(b-26)
simpan("logo-merah.png", mark & (d_m <= d_o)); simpan("logo-oranye.png", mark & (d_o < d_m))
simpan("logo-rs.png", (xx >= 255) & (xx < 500)); simpan("logo-domain.png", xx >= 500)
