"""
Mengukur detik tiap kata langsung dari public/voice-over.mp3 (forced alignment), lalu
membandingkannya dengan UCAP di src/timeline.ts.

Pakai:  pip install pocketsphinx numpy   (butuh ffmpeg)
        python3 scripts/selaraskan.py

Cara kerja: ffmpeg silencedetect memotong audio menjadi frasa, lalu PocketSphinx mencocokkan
kata naskah ke bunyinya. Model akustiknya bahasa Inggris, jadi ejaan Indonesia dipetakan ke
fonem terdekat. Karena teksnya sudah pasti, yang dicari hanya WAKTU-nya.
"""
import pathlib, re, subprocess, sys, tempfile
import numpy as np
from pocketsphinx import Decoder

AKAR = pathlib.Path(__file__).resolve().parent.parent
AUDIO = AKAR / 'public' / 'voice-over.mp3'

# satu baris = satu frasa di antara dua jeda napas narator
NASKAH = """
ini senin terakhir di dua ribu dua puluh enam
sebelum langsung ngebut ngejar daftar tugas
berhenti sebentar
ada satu hal yang perlu dibenerin dulu
niat
jujur deh
pas senin pagi kepala kita sering udah rame duluan
mikirin tugas yang numpuk
target belum kelar
atau takut ketinggalan
hari belum juga siang
tapi hati udah capek
padahal dalam islam
hari senin itu istimewa
di hari inilah rasulullah dilahirkan
wahyu diturunkan
dan setiap senin juga
catatan amal kita dihadapkan kepada allah
karena itu
ada satu pesan penting yang bikin langkah lebih tenang
sesungguhnya
setiap amalan itu tergantung pada niatnya
kalau niatnya cuma takut dibandingin atau ngejar pengakuan
kerjaan kecil aja terasa berat
tapi kalau diniatkan sebagai ibadah
lelahmu belajarmu
bahkan hal sederhana hari ini
semuanya ikut bernilai
jadi senin ini nggak perlu panik pengen nyelesain semuanya sekaligus
luruskan niat
kerjakan satu hal dengan rapi
lalu serahkan sisanya sama allah
pelan
asal tetap melangkah
semoga senin terakhir tahun ini terasa ringan dan berkah ya
hari ini
apa satu prioritas utamamu
tulis di komentar
""".strip().splitlines()

E_TALING = {'deh': 'déh', 'rame': 'ramé', 'capek': 'capék', 'pengen': 'pengén', 'dibenerin': 'dibenérin', 'komentar': 'koméntar', 'istimewa': 'istiméwa', 'target': 'targét'}
FONEM = dict(zip('aiueéobcdfghjklmnprstvwyz', 'AA IY UW AH EH AO B CH D F G HH JH K L M N P R S T V W Y Z'.split()))


def fonem(kata):
    k, p, i = E_TALING.get(kata, kata), [], 0
    while i < len(k):
        d = k[i:i + 2]
        if d == 'ng': p.append('NG'); i += 2
        elif d == 'ny': p += ['N', 'Y']; i += 2
        elif d == 'll': p.append('L'); i += 2
        elif d in ('au', 'ai') and i + 2 == len(k): p.append('AW' if d == 'au' else 'AY'); i += 2
        else: p.append(FONEM[k[i]]); i += 1
    return ' '.join(p)


def kamus():
    baris = []
    for k in sorted({w for f in NASKAH for w in f.split()}):
        dasar = fonem(k)
        alt = {dasar} | ({dasar.rsplit(' ', 1)[0]} if dasar.endswith((' HH', ' K')) else set())  # h/k akhir sering luluh
        for q in list(alt):
            alt |= {q.replace('IY', 'IH'), q.replace('UW', 'UH'), q.replace('AA', 'AH')}
        baris.append(f'{k} {dasar}')
        baris += [f'{k}({n}) {q}' for n, q in enumerate(sorted(alt - {dasar}), 2)]
    return '\n'.join(baris) + '\n'


def frasa():
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', AUDIO, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    mulai = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]
    akhir = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    bunyi, t = [], 0.0
    for i, m in enumerate(mulai):
        if m - t > 0.12:
            bunyi.append((t, m))
        t = akhir[i] if i < len(akhir) else None
    return bunyi


def selaraskan():
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', AUDIO, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2').astype(float)
    pcm = np.clip(pcm * 0.8 * 32767 / np.abs(pcm).max(), -32768, 32767).astype('<i2')
    potong = frasa()
    if len(potong) != len(NASKAH):
        sys.exit(f'Jeda terdeteksi {len(potong)} frasa, naskah {len(NASKAH)} baris. Sesuaikan NASKAH dengan jeda berikut:\n' + '\n'.join(f'{a:7.3f} – {b:7.3f}' for a, b in potong))
    hening = [np.random.default_rng(i).normal(0, 6, n).astype('<i2') for i, n in ((1, 3200), (2, 4800))]
    hasil = []
    with tempfile.NamedTemporaryFile('w', suffix='.dict') as f:
        f.write(kamus()); f.flush()
        for (a, b), teks in zip(potong, NASKAH):
            d = Decoder(samprate=16000, beam=1e-80, wbeam=1e-60, pbeam=1e-80, lw=1.0, loglevel='FATAL', dict=f.name, lm=None)
            d.set_align_text(teks)
            s0 = max(0, int((a - 0.12) * 16000))
            d.start_utt()
            d.process_raw(np.concatenate([hening[0], pcm[s0:int((b + 0.12) * 16000)], hening[1]]).tobytes(), full_utt=True)
            d.end_utt()
            kata = [(re.sub(r'\(\d+\)', '', s.word), s0 / 16000 - 0.2 + s.start_frame / 100) for s in (d.seg() or []) if s.word[0] not in '<[']
            if [k for k, _ in kata] != teks.split():
                print('! gagal diselaraskan:', teks)
            hasil += kata
    return hasil


if __name__ == '__main__':
    ts = (AKAR / 'src' / 'timeline.ts').read_text()
    ucap = [(re.sub(r'[^a-z0-9]', '', k.lower()), float(t)) for k, t in re.findall(r"\['([^']+)', ([\d.]+)", ts[ts.index('export const UCAP'):ts.index('export const BABAK')])]
    ucap = [u for u in ucap if u[0]]
    ukur, lewati = [], 0
    for k, t in selaraskan():  # "dua ribu dua puluh enam" tampil sebagai "2026"
        if lewati:
            lewati -= 1
            continue
        if k == 'dua':
            k, lewati = '2026', 4
        ukur.append((k, max(0.0, t)))
    beda = []
    for i, (k, t) in enumerate(ukur):
        u = ucap[i] if i < len(ucap) else ('-', float('nan'))
        if u[0] == k:
            beda.append(abs(u[1] - t))
        tanda = '' if u[0] == k and abs(u[1] - t) <= 0.05 else '  <-- periksa'
        print(f'{t:7.2f}  {k:14s} timeline {u[1]:6.2f}{tanda}')
    print(f'\n{len(ukur)} kata terukur, {len(beda)} cocok dengan timeline.ts; selisih maks {max(beda):.3f} dtk')
