"""Membuat semua efek suara & ambient (sintesis murni, bebas lisensi). Hanya foley alami: kertas, batu, langkah, angin.
Sengaja TANPA alat musik. Keluaran: public/audio/sfx/*.wav + ambien.mp3
Pakai: python3 scripts/buat_suara.py        (butuh numpy & ffmpeg)
"""
import os, subprocess, sys, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio', 'sfx')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(2027)
N = lambda d: int(d * SR)
T = lambda d: np.arange(N(d)) / SR
derau = lambda d: rng.standard_normal(N(d))


def pita(x, lo, hi, curam=2):
    """Band-pass halus tanpa geser fase."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    f[0] = 1e-3
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (lo / f) ** (2 * curam)) / np.sqrt(1 + (f / hi) ** (2 * curam)), len(x))


def sapu(d, fc, oktaf):
    """Derau dengan pita yang bergerak: fc(p) = frekuensi tengah pada progres p 0..1."""
    n, w, h = N(d), 1024, 256
    y, jendela = np.zeros(n + 2 * w), np.hanning(w + 1)[:-1]
    f = np.fft.rfftfreq(w, 1 / SR); f[0] = 1
    x = rng.standard_normal(n + 2 * w)
    for i in range(0, n + w, h):
        g = np.exp(-0.5 * (np.log2(f / fc(min(1, i / n))) / oktaf) ** 2)
        y[i:i + w] += np.fft.irfft(np.fft.rfft(x[i:i + w] * jendela) * g, w)
    return y[w // 2:w // 2 + n]


def amplop(d, naik, turun=None, bentuk=1.6):
    """Naik halus lalu turun halus; naik = bagian waktu untuk mencapai puncak."""
    p = np.linspace(0, 1, N(d))
    a = np.where(p < naik, 0.5 - 0.5 * np.cos(np.pi * p / naik), 0.5 + 0.5 * np.cos(np.pi * (p - naik) / (1 - naik)))
    return a ** bentuk


def retakan(d, rapat, acak=0.8, panjang=0.0006):
    """Rentetan letupan mikro (serat kertas, pasir, daun). rapat = letupan per detik (angka atau fungsi p)."""
    n = N(d); y = np.zeros(n)
    laju = np.array([rapat(p) if callable(rapat) else rapat for p in np.linspace(0, 1, n)]) / SR
    for i in np.flatnonzero(rng.random(n) < laju):
        L = max(8, int(SR * panjang * rng.uniform(0.5, 2.4)))
        k = min(L, n - i)
        y[i:i + k] += (rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)))[:k] * rng.lognormal(0, acak)
    return y


def modus(d, daftar):
    """Resonansi benda padat: [(Hz, detik peluruhan, amplitudo)]"""
    t = T(d)
    return sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 0.6)) * np.exp(-t / r) for f, r, a in daftar)


def ekor(x, bagian=0.22):
    """Redupkan ujung tiap lapisan supaya tidak ada klik saat terpotong."""
    k = max(8, int(len(x) * bagian)); x = x.copy()
    x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    return x


def ruang(x, basah=0.16, d=0.32, lo=300, hi=3200):
    """Gema ruang kecil supaya suara menyatu, bukan menempel di telinga."""
    x = ekor(x)
    ir = pita(derau(d), lo, hi) * np.exp(-T(d) / (d / 5)); ir[:N(0.006)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    y[:len(x)] = x + basah * y[:len(x)]; y[len(x):] *= basah
    return y


def tempel(d, *lapis):
    y = np.zeros(N(d))
    for mulai, x, a in lapis:
        i = N(mulai); k = min(len(x), len(y) - i); y[i:i + k] += a * ekor(x[:k])
    return y


def simpan(nama, x, puncak=-6.0):
    x = x - x.mean()
    a, b = N(0.0015), min(N(0.03), len(x) // 4)
    x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 2
    x = x / np.abs(x).max() * 10 ** (puncak / 20)
    with wave.open(os.path.join(OUT, f'{nama}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    s = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
    print(f'{nama:13s} {len(x)/SR:5.2f}s  rms {20*np.log10(np.sqrt((x**2).mean())):6.1f} dBFS  pusat spektrum {int((s*f).sum()/s.sum()):5d} Hz')


norm = lambda x: x / (np.abs(x).max() + 1e-12)


def padat(x, k=3.2):
    """Haluskan puncak ekstrem supaya terdengar sebagai gesekan yang rapat, bukan klik-klik lepas."""
    aktif = np.abs(x) > 0.02 * np.abs(x).max()
    r = np.sqrt((x[aktif] ** 2).mean())
    return np.tanh(x / (k * r))


# ── kertas ──
for i, (d, kenc) in enumerate([(0.30, 1.0), (0.26, 1.18), (0.36, 0.9)], 1):
    p = np.linspace(0, 1, N(d))
    robek = padat(pita(retakan(d, lambda q: 2600 + 5200 * q, 0.55), 900 * kenc, 7200 * kenc), 2.2) * amplop(d, 0.45, bentuk=0.8)
    kibas = pita(derau(0.34), 260, 1700) * amplop(0.34, 0.2) * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * T(0.34) + i))
    simpan(f'sobek{i}', ruang(tempel(d + 0.34, (0, norm(robek), 1), (d * 0.7, norm(kibas), 0.42)), 0.12))
simpan('kertas', ruang(padat(pita(retakan(0.5, lambda q: 2400 * (np.sin(np.pi * q) ** 2 + 0.6 * np.exp(-((q - 0.72) / 0.1) ** 2)), 0.6), 900, 5200), 2.4) * amplop(0.5, 0.4, bentuk=0.9), 0.12))
gesek = lambda: norm(sapu(0.13, lambda p: 1500 + 2600 * p, 0.7) * np.linspace(0.1, 1, N(0.13)) ** 2 * np.minimum(1, (1 - np.linspace(0, 1, N(0.13))) * 14))
simpan('lipat', ruang(tempel(0.5, (0, gesek(), 0.8), (0.17, gesek(), 1), (0.31, gesek(), 0.7), (0.1, norm(pita(retakan(0.35, 500), 1500, 6500)), 0.35)), 0.12))

# ── batu ──
ketuk = lambda k: modus(0.3, [(212 * k, 0.045, 1), (468 * k, 0.034, 0.8), (905 * k, 0.022, 0.5), (1630 * k, 0.012, 0.26)]) + 0.5 * norm(pita(derau(0.3), 700, 3600)) * np.exp(-T(0.3) / 0.0035)
for i, k in enumerate([1, 0.86, 1.16], 1):
    simpan(f'ketuk{i}', ruang(ketuk(k), 0.2))
def gedebuk(besar):
    t = T(0.55)
    f = 58 * besar + 74 * np.exp(-t / 0.028)
    bodi = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    dada = norm(pita(derau(0.55), 150, 620)) * np.exp(-t / 0.05)
    tanah = norm(pita(retakan(0.55, lambda q: 900 * np.exp(-q * 7)), 900, 4200))
    return tempel(0.6, (0, bodi, 0.9), (0, dada, 0.8), (0.012, tanah, 0.16))
simpan('jatuh', ruang(gedebuk(1), 0.2))
simpan('taruh', ruang(gedebuk(1.5) * np.exp(-np.arange(N(0.6)) / SR / 0.14), 0.18))
simpan('retak', ruang(tempel(0.4, *[(m, norm(pita(derau(0.03), 700, 5200)) * np.exp(-T(0.03) / 0.003), a) for m, a in [(0, 1), (0.021, 0.5), (0.034, 0.8), (0.07, 0.35), (0.115, 0.5), (0.19, 0.2)]], (0, modus(0.2, [(330, 0.03, 0.5)]), 0.6)), 0.24))
for i, k in enumerate([1, 1.22, 0.88, 1.4], 1):
    tali = modus(0.34, [(146 * k, 0.09, 0.8), (293 * k, 0.05, 0.4), (447 * k, 0.03, 0.2)]) * np.minimum(1, T(0.34) / 0.004)
    batu = modus(0.34, [(1180 * k, 0.014, 1), (2130 * k, 0.009, 0.6), (3350 * k, 0.005, 0.3)])
    simpan(f'kerikil{i}', ruang(tempel(0.36, (0, batu, 0.7), (0.004, tali, 0.7)), 0.2))

# ── tali & gerak udara ──
t = T(0.7)
senar = sum(a * np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.16 * np.exp(-t / 0.05))) / SR) * np.exp(-t / r) for f0, r, a in [(104, 0.16, 1), (211, 0.11, 0.7), (322, 0.075, 0.42), (437, 0.05, 0.25), (561, 0.034, 0.14)])
cambuk = norm(sapu(0.16, lambda p: 2600 - 1700 * p, 0.6)) * np.exp(-T(0.16) / 0.035)
simpan('tali', ruang(tempel(0.75, (0, senar, 0.6), (0, cambuk, 0.42)), 0.2))
simpan('embus', ruang(sapu(0.8, lambda p: 320 + 1250 * np.sin(np.pi * p ** 0.8) ** 2, 0.62) * amplop(0.8, 0.48), 0.14))
simpan('embus-panjang', ruang(sapu(1.9, lambda p: 380 + 950 * np.sin(np.pi * p ** 0.85) ** 2, 0.7) * amplop(1.9, 0.5), 0.14))
simpan('embus-naik', ruang(sapu(1.1, lambda p: 300 * 6 ** p, 0.7) * amplop(1.1, 0.8, bentuk=2), 0.16))
simpan('napas-masuk', sapu(1.5, lambda p: 420 + 900 * p, 0.55) * amplop(1.5, 0.74, bentuk=1.5))
simpan('napas-keluar', tempel(2.1, (0, norm(sapu(2.0, lambda p: 1250 * 0.32 ** p, 0.6) * amplop(2.0, 0.2, bentuk=1.4)), 1), (0.25, norm(pita(retakan(1.6, lambda q: 1300 * np.sin(np.pi * q) ** 2, panjang=0.0004), 2400, 7600)), 0.2)))

# ── balon omongan, pesan, ketikan ──
for i, k in enumerate([1, 1.12, 0.9, 1.22, 0.82], 1):
    t = T(0.16)
    f = 300 * k + 420 * k * (1 - np.exp(-t / 0.022))
    simpan(f'letup{i}', ruang(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.026) * np.minimum(1, t / 0.0025) + 0.12 * norm(pita(derau(0.16), 1500, 5000)) * np.exp(-t / 0.002), 0.2))
for i, k in enumerate([1, 1.13, 0.9], 1):
    t = T(0.07)
    simpan(f'ketik{i}', ruang(norm(pita(derau(0.07), 1300 * k, 3800 * k)) * np.exp(-t / 0.0036) + 0.55 * modus(0.07, [(330 * k, 0.012, 1), (780 * k, 0.007, 0.5)]), 0.1, 0.12))
simpan('kirim', ruang(tempel(0.4, (0, norm(sapu(0.2, lambda p: 700 + 2100 * p, 0.55) * amplop(0.2, 0.7)), 0.8), (0.16, norm(np.sin(2 * np.pi * np.cumsum(520 + 380 * (1 - np.exp(-T(0.14) / 0.02))) / SR) * np.exp(-T(0.14) / 0.024)), 0.7)), 0.18))

# ── jam, langkah, pantulan, daun, emas, lampu ──
for i, k in enumerate([1, 0.84], 1):
    klik = lambda a: a * modus(0.05, [(2250 * k, 0.005, 1), (3700 * k, 0.0035, 0.6), (980 * k, 0.008, 0.5)])
    simpan(f'detik{i}', ruang(tempel(0.12, (0, klik(1), 1), (0.019, klik(0.35), 1)), 0.22))
for i in range(1, 4):
    tumit = norm(pita(derau(0.1), 110, 420)) * np.exp(-T(0.1) / 0.018)
    kerisik = norm(padat(pita(retakan(0.16, lambda q: 4200 * np.exp(-((q - 0.35) / 0.25) ** 2), 0.6), 850, 4200), 2.4) * amplop(0.16, 0.3, bentuk=1))
    simpan(f'langkah{i}', ruang(tempel(0.26, (0, tumit, 1), (0.018 + 0.006 * i, kerisik, 0.4)), 0.12))
for i, k in enumerate([1, 0.82], 1):
    t = T(0.42)
    f = 150 * k * (1 + 0.55 * np.exp(-((t - 0.09) / 0.07) ** 2))
    w = 2 * np.pi * np.cumsum(f) / SR
    simpan(f'pantul{i}', ruang((np.sin(w) + 0.55 * np.sin(2 * w) + 0.3 * np.sin(3 * w) + 0.12 * np.sin(4 * w)) * np.exp(-t / 0.085) * np.minimum(1, t / 0.006), 0.18))
simpan('daun', ruang(padat(pita(retakan(1.5, lambda q: 5200 * np.sin(np.pi * q ** 0.7) ** 2 * (0.6 + 0.4 * np.sin(q * 23)), 0.6, panjang=0.0005), 1500, 6200), 2.4) * amplop(1.5, 0.35, bentuk=1.0), 0.14))
kilap = np.zeros(N(1.5))
for _ in range(70):
    m = rng.beta(1.6, 2.6) * 1.35; L = rng.uniform(0.012, 0.045); f = rng.uniform(3100, 8200)
    g = np.sin(2 * np.pi * f * T(L * 4)) * np.exp(-T(L * 4) / (L / 2)) * rng.lognormal(-0.6, 0.6)
    i = N(m); k = min(len(g), len(kilap) - i); kilap[i:i + k] += g[:k]
simpan('emas', ruang(kilap, 0.3, 0.5, 1500, 7000))
simpan('lampu', ruang(modus(0.3, [(1870, 0.05, 0.7), (3120, 0.034, 0.5), (5260, 0.018, 0.28)]) * np.minimum(1, T(0.3) / 0.0012), 0.24))

# ── ambient sepanjang video: udara malam (gelap) -> angin pagi (terang) ──
durasi = float(sys.argv[1]) if len(sys.argv) > 1 else 83.633
def udara(benih):
    r = np.random.default_rng(benih); n = N(durasi)
    p = np.arange(n) / SR
    putih = r.standard_normal(n)
    malam, pagi, daun = pita(putih, 170, 520, 1), pita(putih, 260, 1150, 1), pita(r.standard_normal(n), 1800, 5200, 1)
    lambat = lambda hz, s: np.interp(p, np.arange(0, durasi + 2 / hz, 1 / hz), np.random.default_rng(s).random(int(durasi * hz) + 3))
    halus = lambda x: np.convolve(np.pad(x, N(0.5), mode='edge')[::441], np.hanning(101) / np.hanning(101).sum(), 'same')
    besar = lambda x: np.interp(p, np.arange(len(halus(x))) * 0.01 - 0.5, halus(x))
    terang = 1 / (1 + np.exp(-(p - 55.9) / 0.5))
    fajar = 1 / (1 + np.exp(-(p - 69.6) / 0.7))
    ayat = 1 - 0.55 * np.exp(-((p - 59.4) / 1.9) ** 4)   # paling hening saat ayat
    x = malam / malam.std() * (1 - terang) * (0.7 + 0.5 * besar(lambat(0.45, benih + 1))) + pagi / pagi.std() * terang * (0.55 + 0.7 * besar(lambat(0.35, benih + 2))) * (0.75 + 0.35 * fajar) + 0.22 * daun / daun.std() * terang * (0.3 + 0.7 * fajar) * besar(lambat(0.5, benih + 3))
    return x * ayat * np.minimum(1, p / 0.6) * np.minimum(1, np.maximum(0, durasi - p) / 2.4) ** 1.3
lr = np.stack([udara(11), udara(12)], 1); tengah = lr.mean(1, keepdims=True); lr = tengah + 0.6 * (lr - tengah)
lr *= 10 ** (-20 / 20) / np.sqrt((lr ** 2).mean())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(OUT, 'ambien.mp3')], input=lr.astype('<f4').tobytes(), check=True)
print('ambien', round(durasi, 2), 's')
