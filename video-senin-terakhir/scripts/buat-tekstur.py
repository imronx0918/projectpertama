"""Membuat tekstur halus (awan, kabut, grain, kertas) secara prosedural. Butuh numpy + pillow."""
import sys
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/tex"


def fbm(h, w, seed, beta=2.6, sx=1.0, lo=2):
    """Noise fraktal yang bisa di-tile (spektrum 1/f^beta)."""
    g = np.random.default_rng(seed)
    fy = np.fft.fftfreq(h)[:, None] * h
    fx = np.fft.fftfreq(w)[None] * w * sx
    r = np.sqrt(fy**2 + fx**2)
    amp = np.where(r < lo, 0, 1 / np.maximum(r, 1) ** (beta / 2))
    z = np.fft.ifft2(amp * np.exp(2j * np.pi * g.random((h, w)))).real
    return (z - z.mean()) / z.std()


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save_alpha(a, name, q=70):
    a8 = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    im = Image.merge("RGBA", [Image.new("L", a8.shape[::-1], 255)] * 3 + [Image.fromarray(a8)])
    im.save(f"{OUT}/{name}", quality=q, alpha_quality=q, method=6)


save_alpha(smooth(fbm(700, 1400, 12, 3.0, 1.9), -0.25, 2.7), "awan.webp")
save_alpha(smooth(fbm(500, 1400, 21, 3.3, 3.6), -0.6, 2.2), "kabut.webp")
g = np.random.default_rng(3).normal(0, 1, (540, 540))
g = (g + 0.6 * np.roll(g, 1, 0) + 0.6 * np.roll(g, 1, 1)) / 1.5
Image.fromarray(np.clip(128 + g * 34, 0, 255).astype(np.uint8)).save(f"{OUT}/grain.png")
k = fbm(900, 900, 5, 1.5, 1.0, 6) * 0.6 + fbm(900, 900, 9, 0.8, 0.25, 20) * 0.5
save_alpha(smooth(k, -0.6, 3.2) * 0.9, "kertas.webp", 60)
