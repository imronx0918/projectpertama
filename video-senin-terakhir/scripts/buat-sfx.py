"""
Membuat SFX & ambience non-musikal (murni derau tersaring + ketukan sintetis) ke public/sfx/.
Pakai: python3 scripts/buat-sfx.py   (butuh numpy, scipy, ffmpeg)
Waktu ambience dibaca dari CUE di src/timeline.ts, jadi jalankan ulang bila beat digeser jauh.
"""
import pathlib, re, subprocess, wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
AKAR = pathlib.Path(__file__).resolve().parent.parent
KELUAR = AKAR / 'public' / 'sfx'
KELUAR.mkdir(parents=True, exist_ok=True)
R = np.random.default_rng(28122026)

T = lambda d: np.arange(int(d * SR)) / SR
db = lambda v: 10 ** (v / 20)


def derau(d, miring=0.0):
    """Derau berwarna: spektrum ∝ f^-miring."""
    n = int(d * SR)
    X = np.fft.rfft(R.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    X *= np.maximum(f, 25) ** -miring
    x = np.fft.irfft(X, n)
    return x / x.std() * 0.25


def saring(x, lo=None, hi=None, orde=2):
    if lo and hi:
        s = butter(orde, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo:
        s = butter(orde, lo, 'highpass', fs=SR, output='sos')
    else:
        s = butter(orde, hi, 'lowpass', fs=SR, output='sos')
    return sosfilt(s, x)


def sapuan(x, fc, q=1.1):
    """Bandpass yang frekuensinya bergerak (state-variable filter)."""
    g = np.tan(np.pi * np.clip(fc, 40, SR * 0.4) / SR)
    k = 1 / q
    a1 = 1 / (1 + g * (g + k))
    y = np.empty_like(x)
    s1 = s2 = 0.0
    for i in range(len(x)):
        v3 = x[i] - s2
        v1 = a1[i] * s1 + g[i] * a1[i] * v3
        v2 = s2 + g[i] * v1
        s1, s2 = 2 * v1 - s1, 2 * v2 - s2
        y[i] = v1 * k
    return y


def kurva(d, titik):
    """Automasi: [(0..1 atau detik, nilai)] → larik halus."""
    x, y = zip(*titik)
    t = np.linspace(0, 1, int(d * SR), endpoint=False) if max(x) <= 1 else T(d)
    i = np.clip(np.searchsorted(x, t, 'right') - 1, 0, len(x) - 2)
    x, y = np.array(x, float), np.array(y, float)
    p = np.clip((t - x[i]) / np.maximum(1e-9, x[i + 1] - x[i]), 0, 1)
    p = p * p * (3 - 2 * p)
    return y[i] + (y[i + 1] - y[i]) * p


def gema(x, lama=0.6, basah=0.2, gelap=3000):
    """Ruang kecil/besar: konvolusi dengan ekor derau yang meluruh (kiri-kanan berbeda)."""
    ekor = int(lama * SR)
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    x = np.pad(x, ((0, ekor), (0, 0)))
    out = []
    for c in range(2):
        ir = saring(derau(lama), None, gelap, 1) * np.exp(-6.9 * T(lama) / lama)
        ir[: int(0.009 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        out.append(x[:, c] + basah * fftconvolve(x[:, c], ir)[: len(x)])
    return np.stack(out, 1)


def geser(x, dari=-0.5, ke=0.5):
    p = (np.linspace(dari, ke, len(x)) + 1) * np.pi / 4
    return np.stack([x * np.cos(p), x * np.sin(p)], 1) * np.sqrt(2)


def simpan(nama, x, puncak=-6.0):
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    x = x - x.mean(0)
    n = int(0.003 * SR)
    x[:n] *= np.linspace(0, 1, n)[:, None]
    m = int(0.03 * SR)
    x[-m:] *= np.linspace(1, 0, m)[:, None]
    x = x / np.abs(x).max() * db(puncak)
    with wave.open(str(KELUAR / f'{nama}.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).round().astype('<i2').tobytes())
    print(f'{nama:10s} {len(x) / SR:5.2f} dtk')


# ——— ketukan & dentum ———
def dentum():
    t = T(1.3)
    fase = 2 * np.pi * np.cumsum(46 + 60 * np.exp(-t / 0.045)) / SR
    badan = np.tanh(2.0 * np.sin(fase) * np.exp(-t / 0.3)) * 0.7
    dada = np.sin(2 * fase) * np.exp(-t / 0.17) * 0.45 + np.sin(3.98 * fase) * np.exp(-t / 0.08) * 0.24
    klik = saring(derau(1.3), 180, 900) * np.exp(-t / 0.02) * 0.5
    simpan('dentum', gema((badan + dada + klik) * (1 - np.exp(-t / 0.003)), 1.7, 0.3, 1300))


def ketuk():
    t = T(0.22)
    x = np.sin(2 * np.pi * 228 * t) * np.exp(-t / 0.03) + 0.5 * np.sin(2 * np.pi * 397 * t) * np.exp(-t / 0.017)
    x += saring(derau(0.22), 600, 2800) * np.exp(-t / 0.006) * 0.8
    simpan('ketuk', gema(x, 0.45, 0.16, 2400))


def tik():
    t = T(0.05)
    simpan('tik', gema(saring(derau(0.05), 2200, 6500) * np.exp(-t / 0.0035) + 0.3 * np.sin(2 * np.pi * 1700 * t) * np.exp(-t / 0.004), 0.25, 0.1, 5000))


def letup():
    t = T(0.24)
    fase = 2 * np.pi * np.cumsum(290 + 330 * np.clip(t / 0.06, 0, 1) ** 0.6) / SR
    simpan('letup', gema(np.sin(fase) * np.exp(-t / 0.024) * (1 - np.exp(-t / 0.002)), 0.35, 0.12, 2600))


def padam():
    """Riffle halus: 51 kotak minggu yang padam beruntun."""
    x = np.zeros(int(1.15 * SR))
    for i in range(0, 51, 2):
        at = i / 51 * 1.02 - 0.12
        if at < 0:
            continue
        g = T(0.03)
        b = saring(derau(0.03), 1400 + 900 * R.random(), 5200) * np.exp(-g / 0.004) * (0.55 + 0.45 * R.random())
        j = int(at * SR)
        x[j: j + len(b)] += b
    simpan('padam', gema(x, 0.3, 0.12, 4200))


def langkah():
    t = T(0.26)
    x = saring(derau(0.26, 0.5), 110, 800) * np.exp(-t / 0.04) + 0.28 * saring(derau(0.26), 1400, 4200) * np.exp(-t / 0.022)
    simpan('langkah', gema(x * (1 - np.exp(-t / 0.004)), 0.35, 0.1, 2200))


# ——— udara, kertas, pena ———
def whoosh():
    d = 1.0
    x = sapuan(derau(d, 0.35), kurva(d, [(0, 240), (0.5, 1350), (1, 380)]), 0.9) * kurva(d, [(0, 0), (0.48, 1), (1, 0)]) ** 1.4
    simpan('whoosh', gema(geser(x), 0.7, 0.2, 3200))


def ngebut():
    d = 2.52
    t = T(d)
    p = t / d
    kisi = 1 - 0.3 * (0.5 + 0.5 * np.cos(2 * np.pi * np.cumsum(4 + 13 * p ** 2) / SR))
    x = sapuan(derau(d, 0.3), 230 + 1650 * p ** 2.2, 0.85) * (0.04 + 0.96 * p ** 1.7) * kisi
    x[-int(0.045 * SR):] *= np.linspace(1, 0, int(0.045 * SR))
    simpan('ngebut', gema(geser(x, -0.15, 0.15), 0.5, 0.12, 2200))


def hembus():
    d = 1.5
    x = sapuan(derau(d, 0.3), kurva(d, [(0, 980), (1, 300)]), 0.8) * kurva(d, [(0, 0), (0.2, 1), (1, 0)])
    simpan('hembus', gema(x, 0.6, 0.18, 2200))


def mekar():
    d = 2.6
    amp = kurva(d, [(0, 0), (0.36, 1), (1, 0)])
    x = sapuan(derau(d, 0.4), kurva(d, [(0, 420), (0.4, 2600), (1, 1300)]), 0.6) * amp + 0.5 * saring(derau(d, 1.0), 90, 300) * amp
    simpan('mekar', gema(geser(x, -0.1, 0.1), 1.6, 0.35, 5200))


def kilau():
    x = np.zeros((int(1.1 * SR), 2))
    for _ in range(46):
        at = R.exponential(0.27)
        if at > 0.95:
            continue
        g = T(R.uniform(0.012, 0.024))
        fc = R.uniform(4200, 8800)
        b = saring(derau(len(g) / SR + 0.001)[: len(g)], fc * 0.94, fc * 1.06) * np.exp(-g / 0.006) * np.exp(-at * 1.6) * R.uniform(0.3, 1)
        j, p = int(at * SR), R.uniform(0.15, 0.85)
        x[j: j + len(b), 0] += b * (1 - p)
        x[j: j + len(b), 1] += b * p
    simpan('kilau', gema(x, 1.3, 0.5, 9000))


def serat(d, hz=70):
    """Kekasaran serat kertas: modulasi acak cepat."""
    return np.clip(0.6 + saring(derau(d), 8, hz) * 3.2, 0.05, 1.6)


def kertas():
    d = 0.32
    x = sapuan(derau(d, 0.15), kurva(d, [(0, 1300), (0.4, 3600), (1, 1900)]), 0.7) * kurva(d, [(0, 0), (0.16, 1), (1, 0)]) * serat(d)
    simpan('kertas', gema(geser(x, -0.25, 0.25), 0.4, 0.12, 4500))


def halaman():
    d = 0.95
    a = sapuan(derau(d, 0.2), kurva(d, [(0, 650), (0.45, 2900), (1, 1100)]), 0.7) * kurva(d, [(0, 0), (0.4, 1), (0.62, 0.35), (1, 0)]) * serat(d, 50)
    g = T(d) - 0.56
    b = saring(derau(d, 0.6), 160, 1500) * np.where(g > 0, np.exp(-np.maximum(g, 0) / 0.05), 0) * 0.9
    simpan('halaman', gema(geser(a, 0.4, -0.3) + b[:, None], 0.6, 0.16, 4200))


def gores():
    d = 0.95
    x = np.zeros(int(d * SR))
    for at, lama, fc in ((0.0, 0.3, 2500), (0.33, 0.2, 3300), (0.56, 0.36, 2200)):
        s = sapuan(derau(lama, 0.1), kurva(lama, [(0, fc), (0.6, fc * 1.35), (1, fc * 0.9)]), 1.0) * kurva(lama, [(0, 0), (0.2, 0.9), (0.75, 1), (1, 0)]) * serat(lama, 90)
        j = int(at * SR)
        x[j: j + len(s)] += s[: len(x) - j]
    simpan('gores', gema(x, 0.35, 0.1, 5000))


def centang():
    x = np.zeros(int(0.36 * SR))
    for at, lama, f0, f1 in ((0.0, 0.075, 2300, 2900), (0.1, 0.2, 2500, 4300)):
        s = sapuan(derau(lama, 0.1), kurva(lama, [(0, f0), (1, f1)]), 1.0) * kurva(lama, [(0, 0), (0.18, 1), (1, 0)]) * serat(lama, 100)
        j = int(at * SR)
        x[j: j + len(s)] += s
    simpan('centang', gema(x, 0.35, 0.1, 5200))


def kepak():
    d = 0.8
    t = T(d)
    x = saring(derau(d, 0.3), 210, 1250) * sum(0.82 ** i * np.exp(-((t - 0.06 - i * 0.128) / 0.026) ** 2) for i in range(6))
    simpan('kepak', gema(geser(x, -0.3, 0.3), 0.5, 0.14, 2600))


# ——— ambience sepanjang video, mengikuti alur suasana ———
def udara():
    naskah = (AKAR / 'src' / 'timeline.ts').read_text()
    c = {k: float(v) for k, v in re.findall(r'^\s+(\w+): (\d+(?:\.\d+)?),', naskah[naskah.index('export const CUE'):], re.M)}
    d = float(re.search(r'TOTAL_DETIK = ([\d.]+)', naskah).group(1))
    #            detik                     rendah angin segar
    titik = [(0.0,                          0.55, 0.30, 0.05), (c['gasPol'], 0.75, 0.40, 0.05), (c['rem'], 0.95, 0.60, 0.05), (c['rem'] + 0.45, 0.10, 0.03, 0.0),
             (c['niatMuncul'], 0.10, 0.03, 0.0), (c['niatMuncul'] + 0.7, 0.55, 0.35, 0.10), (11.8, 0.70, 0.22, 0.02), (c['cincin'], 1.00, 0.45, 0.03),
             (c['cakrawalaRedup'], 0.70, 0.40, 0.05), (c['hatiDigambar'], 0.45, 0.12, 0.0), (c['benangLunglai'], 0.35, 0.08, 0.0),
             (c['benangKencang'] + 0.8, 0.40, 0.55, 0.25), (c['gerbang1'] + 0.6, 0.60, 0.30, 0.10), (c['keluarGerbang'], 0.55, 0.32, 0.12),
             (c['keluarGerbang'] + 0.9, 0.35, 0.60, 0.35), (c['halamanPenuh'], 0.25, 0.30, 0.22), (c['redup'], 0.25, 0.28, 0.20),
             (c['redup'] + 0.7, 0.85, 0.40, 0.02), (49.6, 1.00, 0.22, 0.0), (c['titikMasuk'], 0.60, 0.15, 0.0), (c['fajar'] + 0.6, 0.30, 0.70, 0.55),
             (58.6, 0.30, 0.62, 0.50), (60.0, 0.38, 0.62, 0.40), (c['tegakLurus'], 0.28, 0.45, 0.40), (c['terbang'] + 0.9, 0.22, 0.95, 0.75), (c['jalan'] + 0.5, 0.28, 0.70, 0.55),
             (c['terbit'] + 1.3, 0.32, 0.80, 0.65), (76.0, 0.28, 0.50, 0.42), (c['outro'], 0.28, 0.45, 0.38), (c['outro'] + 1.0, 0.45, 0.30, 0.12), (d - 1.4, 0.40, 0.25, 0.10), (d, 0, 0, 0)]
    out = []
    for sisi in range(2):
        lapis = [saring(derau(d, 1.0), 70, 340) * 1.0, saring(derau(d, 0.6), 330, 1500) * 0.62, saring(derau(d, 0.4), 1700, 6000) * 0.30]
        for i, hz in enumerate((0.16, 0.23, 0.31)):  # embusan pelan
            n = int(d * 20)
            pelan = np.interp(T(d) * 20, np.arange(n), sosfilt(butter(2, hz, 'lowpass', fs=20, output='sos'), R.standard_normal(n)))
            lapis[i] = lapis[i] * np.clip(1 + 0.45 * pelan / pelan.std(), 0.25, 2) * kurva(d, [(a[0], a[1 + i]) for a in titik])
        out.append(sum(lapis))
    x = np.stack(out, 1)
    tengah = x.mean(1, keepdims=True)
    x = tengah + (x - tengah) * 0.7
    x[: int(0.12 * SR)] *= np.linspace(0, 1, int(0.12 * SR))[:, None]
    simpan('udara', x, -6)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', KELUAR / 'udara.wav', '-c:a', 'libmp3lame', '-b:a', '112k', KELUAR / 'udara.mp3'], check=True)
    (KELUAR / 'udara.wav').unlink()


for buat in (dentum, ketuk, tik, letup, padam, langkah, whoosh, ngebut, hembus, mekar, kilau, kertas, halaman, gores, centang, kepak, udara):
    buat()
