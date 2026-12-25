"""Membuat sprite batu berukir, kerikil, kabut, grain & serat kertas (numpy + Pillow, tanpa aset luar).
Jalankan: python3 scripts/buat_tekstur.py [batu|kerikil|retak|kabut|grain|kertas]..."""
import sys, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
OUT = Path(__file__).resolve().parent.parent / "public" / "tekstur"; OUT.mkdir(parents=True, exist_ok=True)

def buram(a, s):
    if s <= 0: return a
    fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.rfftfreq(a.shape[1])[None, :]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (math.pi * s) ** 2 * (fx**2 + fy**2)), a.shape)
def derau(n, s, rng):
    a = buram(rng.standard_normal((n, n)), s); a -= a.mean(); return a / (a.std() + 1e-9)
def halus(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def ikon(nama, N):
    """Mask ukiran 0..1 digambar pada kanvas N x N (supersampling 2x)."""
    K = N * 2; im = Image.new("L", (K, K), 0); d = ImageDraw.Draw(im); c = K / 2; u = K / 760 * 1.34; w = int(12 * u)
    P = lambda pts: [(c + x * u, c + y * u) for x, y in pts]
    def garis(pts, tutup=False, tebal=w):
        q = P(pts) + ([P(pts)[0]] if tutup else []); d.line(q, fill=255, width=tebal, joint="curve")
        for x, y in q: d.ellipse([x - tebal / 2, y - tebal / 2, x + tebal / 2, y + tebal / 2], fill=255)
    if nama == "pesawat":
        N_, F, L, Kk, B = (118, -78), (-122, -4), (-34, 30), (-18, 96), (36, 58)
        garis([N_, F, L, B], True); garis([N_, L, Kk]); garis([Kk, (6, 47)])
    elif nama == "omongan":
        r = P([(-116, -92), (116, 58)]); d.rounded_rectangle([r[0][0], r[0][1], r[1][0], r[1][1]], radius=46 * u, outline=255, width=w)
        d.polygon(P([(-58, 46), (2, 46), (-66, 112)]), fill=255); d.polygon(P([(-46, 40), (-14, 40), (-52, 86)]), fill=0)
        d.rectangle([*P([(-44, 36)])[0], *P([(-16, 47)])[0]], fill=0)
        for x in (-50, 0, 50): q = P([(x - 13, -30), (x + 13, -4)]); d.ellipse([*q[0], *q[1]], fill=255)
    elif nama == "pasir":
        garis([(-72, -112), (72, -112)]); garis([(-72, 112), (72, 112)])
        t = np.linspace(0, 1, 40); kn = [(56 * (1 - s) ** 0.62 + 7, -110 + 110 * s) for s in t] + [(56 * s ** 0.62 + 7, 110 * s) for s in t]
        garis(kn, tebal=int(11 * u)); garis([(-x, y) for x, y in kn], tebal=int(11 * u))
        d.polygon(P([(-30, 104), (30, 104), (0, 58)]), fill=255); d.polygon(P([(-26, -52), (26, -52), (0, -14)]), fill=255)
    return np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float) / 255

def retakan(N, seed):
    rng = np.random.default_rng(seed); K = N * 2; im = Image.new("L", (K, K), 0); d = ImageDraw.Draw(im)
    def cabang(x, y, sudut, panjang, tebal, dalam=0):
        n = int(panjang / 26)
        for i in range(n):
            sudut += rng.normal(0, 0.30); nx, ny = x + math.cos(sudut) * 26, y + math.sin(sudut) * 26
            t = max(2.4, tebal * (1 - 0.62 * i / max(1, n))) * K / 1520
            q = [(K / 2 + a * K / 1520, K / 2 + b * K / 1520) for a, b in ((x, y), (nx, ny))]
            d.line(q, fill=255, width=int(round(t))); r = t / 2; d.ellipse([q[1][0] - r, q[1][1] - r, q[1][0] + r, q[1][1] + r], fill=255)
            if dalam < 2 and rng.random() < 0.17 and i > 1: cabang(nx, ny, sudut + rng.choice([-1, 1]) * rng.uniform(0.55, 1.0), panjang * rng.uniform(0.28, 0.5), tebal * 0.6, dalam + 1)
            x, y = nx, ny
    for s in (-2.0, -0.55, 0.62, 1.75, 2.95): cabang(-30, 20, s, 760, 21)
    return np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float) / 255

EMAS = np.array([0.93, 0.74, 0.40])
def batu(nama, seed, a, b, p, harmon, albedo, ukir=None, N=1140, keluar=760, mode="malam", dalam=0.052, pecah=False):
    rng = np.random.default_rng(seed); s = np.linspace(-1.12, 1.12, N); x, y = np.meshgrid(s, s); th = np.arctan2(y, x); r = np.hypot(x, y)
    R = 1 / ((np.abs(np.cos(th)) / a) ** p + (np.abs(np.sin(th)) / b) ** p) ** (1 / p)
    for k, am, ph in harmon: R = R * (1 + am * np.cos(k * th + ph))
    q = r / R; isi = np.clip(1 - q**2.25, 0, 1); z = 0.66 * isi**0.56
    rel = derau(N, N * 0.085, rng) * 0.034 + derau(N, N * 0.028, rng) * 0.0125 + derau(N, N * 0.008, rng) * 0.0030 + derau(N, N * 0.0021, rng) * 0.00115
    z = z + rel * np.clip(isi * 3, 0, 1)
    M = np.zeros((N, N)) if ukir is None else ukir; Mb = buram(M, N * 0.0026); z = z - dalam * Mb
    gy, gx = np.gradient(z, s, s); nz = 1 / np.sqrt(gx**2 + gy**2 + 1); nx, ny = -gx * nz, -gy * nz
    def lam(v, lilit=0.0): v = np.array(v, float); v /= np.linalg.norm(v); return np.clip((nx * v[0] + ny * v[1] + nz * v[2] + lilit) / (1 + lilit), 0, 1)
    bint = np.clip(derau(N, N * 0.0018, rng), -3, 3); awan = derau(N, N * 0.05, rng); urat = np.exp(-(derau(N, N * 0.06, rng) / 0.055) ** 2)
    alb = np.array(albedo)[None, None] * (1 + 0.075 * awan + 0.055 * bint)[..., None] + 0.045 * (urat * halus(0.2, 0.9, awan))[..., None]
    alb = alb * (1 - 0.30 * (derau(N, N * 0.0024, rng) > 2.35))[..., None] * (1 - 0.50 * Mb)[..., None]
    ao = np.clip(0.38 + 0.62 * isi**0.5, 0, 1) * (1 - 0.34 * halus(-0.1, 1.0, y / b)); fres = (1 - nz) ** 2.6
    if mode == "malam":
        cahaya = 0.98 * lam((-0.52, -0.80, 0.62), 0.12)[..., None] * np.array([1.0, 0.93, 0.79]) + 0.20 * lam((0.9, 0.25, 0.35), 0.2)[..., None] * np.array([0.50, 0.78, 0.72]) + 0.155 * np.array([0.62, 0.80, 0.76])
        tepi = 0.46 * (fres * np.clip(-ny * 0.85 - nx * 0.45 + 0.05, 0, 1))[..., None] * np.array([1.0, 0.90, 0.68]) + 0.34 * (fres * np.clip(nx * 0.95 + ny * 0.1, 0, 1))[..., None] * np.array([0.50, 0.82, 0.74])
    else:
        cahaya = 0.80 * lam((0.35, -0.85, 0.65), 0.30)[..., None] * np.array([1.0, 0.94, 0.82]) + 0.46 * np.array([0.93, 0.98, 0.93]) + 0.16 * lam((-0.7, 0.6, 0.3), 0.3)[..., None] * np.array([0.78, 0.90, 0.74])
        tepi = 0.30 * (fres * np.clip(-ny + 0.1, 0, 1))[..., None] * np.array([1.0, 0.95, 0.82])
    rgb = alb * cahaya * ao[..., None] + tepi
    al = halus(1.0, 1.0 - 0.014, q)
    def simpan(c, al, nm):
        o = np.dstack([np.clip(c, 0, 1) ** (1 / 1.16) * 255, np.clip(al, 0, 1) * 255]).astype("uint8")
        Image.fromarray(o).resize((keluar, keluar), Image.LANCZOS).save(OUT / nm, optimize=True)
    simpan(rgb, al, f"{nama}.png")
    if ukir is not None:
        kil = lam((-0.45, -0.8, 0.5)); spek = np.clip(lam((-0.3, -0.7, 0.72)), 0, 1) ** 16
        e = EMAS[None, None] * (0.50 + 0.70 * kil)[..., None] + 0.42 * spek[..., None] * np.array([1, 0.93, 0.74]) + 0.035 * bint[..., None]
        simpan(e, np.clip(M * 1.08, 0, 1) * al, f"{nama}-emas.png")

B = {1: dict(seed=11, a=0.86, b=0.97, p=2.22, harmon=[(2, .020, .6), (3, .030, 1.1), (4, .013, 2.0), (5, .008, .3)], albedo=(.40, .48, .455)),
     2: dict(seed=23, a=1.00, b=0.82, p=2.35, harmon=[(2, .018, 1.9), (3, .026, 2.6), (4, .016, .4), (5, .009, 1.0)], albedo=(.47, .455, .41)),
     3: dict(seed=37, a=0.92, b=0.90, p=2.55, harmon=[(3, .036, .2), (4, .021, 1.3), (5, .012, 2.2), (6, .006, .8)], albedo=(.38, .435, .47))}
IK = {1: "pesawat", 2: "omongan", 3: "pasir"}
def kerja(apa):
    if apa.startswith("batu"):
        i = int(apa[4]); N = 1140
        for m, sf in (("malam", ""), ("pagi", "-pagi")): batu(f"batu{i}{sf}", ukir=ikon(IK[i], N), mode=m, **B[i])
    if apa == "retak": batu("batu-retak", ukir=retakan(1140, 5), dalam=0.040, **B[1])
    if apa == "kerikil":
        for i, (a, b, s, al) in enumerate([(1, .74, 51, (.46, .50, .46)), (.92, .82, 52, (.40, .47, .47)), (1, .68, 53, (.52, .50, .44)), (.86, .86, 54, (.43, .47, .50))], 1):
            batu(f"kerikil{i}", s, a, b, 2.25, [(2, .02, i), (3, .035, i * 1.7), (4, .015, i * .6)], al, N=520, keluar=260)
    if apa == "kabut":
        for i, (sd, beta) in enumerate(((3, 1.75), (8, 1.95)), 1):
            n = 1024; rng = np.random.default_rng(sd); f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None, :] * 2.1); f[0, 0] = 1
            a = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((n, n))) / f**beta, (n, n)); a = (a - a.mean()) / a.std(); al = halus(-0.5, 2.3, a) * 255
            Image.fromarray(np.dstack([np.full((n, n, 3), 255), al]).astype("uint8")).resize((900, 900), Image.LANCZOS).save(OUT / f"kabut{i}.png", optimize=True)
    if apa == "grain":
        rng = np.random.default_rng(1); n = 540; g = rng.standard_normal((n, n)); al = np.clip(np.abs(g) * 12.5, 0, 46)
        Image.fromarray(np.dstack([np.repeat((g > 0)[..., None] * 255, 3, 2), al]).astype("uint8")).save(OUT / "grain.png", optimize=True)
    if apa == "kertas":
        rng = np.random.default_rng(4); n = 900; s = derau(n, 1.0, rng) * .5 + derau(n, 6, rng) * .4 + derau(n, 60, rng) * .5
        im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im)
        for _ in range(420):
            x, y, t, l = rng.uniform(0, n), rng.uniform(0, n), rng.uniform(0, 6.28), rng.uniform(8, 34); d.line([x, y, x + math.cos(t) * l, y + math.sin(t) * l], fill=int(rng.uniform(60, 190)), width=1)
        al = np.clip(9 + 6 * s + np.asarray(im) / 255 * 20, 0, 40); Image.fromarray(np.dstack([np.full((n, n), 92), np.full((n, n), 74), np.full((n, n), 44), al]).astype("uint8")).save(OUT / "kertas.png", optimize=True)
for x in sys.argv[1:] or ["batu1", "batu2", "batu3", "retak", "kerikil", "kabut", "grain", "kertas"]: kerja(x); print("ok", x)
