# 🚀 Panduan Deploy — Komputer Sendiri + Cloudflare Tunnel

```
HP Imron ◄──┐                                              ┌──► HP Rofiatul
            │ HTTPS + WebSocket                            │
            ├──► Cloudflare ◄══ tunnel (koneksi KELUAR) ═══╪══ 🖥️ Komputer-mu (menyala 24 jam)
            │   kita.minhajulmuttaqin.ponpes.id            │     ├─ server Kita (Node.js + SQLite)
            │                                              │     └─ cloudflared
            ├──► Cloudflare TURN (relay video call)  ◄─────┤
            └──── FCM Google (bangunkan HP) ◄──────────────┘
```

**Kenapa tanpa IP publik bisa?** `cloudflared` yang berjalan di komputermu membuka koneksi **keluar** ke
Cloudflare. HP terhubung ke Cloudflare, lalu Cloudflare meneruskannya lewat terowongan itu. Tidak perlu
IP publik, port forwarding, atau setting router, dan HTTPS otomatis.

**Kenapa TURN pakai Cloudflare?** Tunnel hanya meneruskan HTTP/WebSocket, bukan UDP. Server TURN (coturn)
tidak bisa dijalankan di belakang tunnel, jadi kita memakai layanan TURN milik Cloudflare.

### Yang kamu butuhkan
- **Komputer yang menyala 24 jam** dengan internet stabil: PC lama, mini PC, laptop, atau Raspberry Pi 4/5.
  Spesifikasinya ringan (RAM 2 GB sudah lebih dari cukup).
  - Linux (Ubuntu/Debian/Armbian) → **Bagian 5A, Docker** (paling stabil)
  - Windows 10/11 → **Bagian 5B**
- **Akun Cloudflare** gratis: https://dash.cloudflare.com/sign-up
- **Akses ke pengaturan domain** `minhajulmuttaqin.ponpes.id`
- Akun Google untuk Firebase (FCM saja, gratis)

> ⚠️ **Kalau komputer mati, listrik padam, atau internet putus, app ikut tidak bisa dipakai.**
> Kalau bisa, pasang di tempat yang ada UPS-nya. Chat yang ditulis saat server mati tetap aman di HP dan
> terkirim otomatis begitu server hidup lagi.

---

## Bagian 1 — Pindahkan DNS domain ke Cloudflare

Cloudflare Tunnel dengan nama domain sendiri **mewajibkan** DNS domain dikelola Cloudflare.
Ini berlaku untuk seluruh `minhajulmuttaqin.ponpes.id`, termasuk website dan email pondok. Jika
dikerjakan dengan teliti, website dan email **tetap berjalan normal**.

> Kalau domain ini dikelola orang lain di pondok, ajak dia mengerjakan bagian ini bersama.

1. Login https://dash.cloudflare.com → **Add a domain** (atau *Add site*) → ketik `minhajulmuttaqin.ponpes.id`
   → pilih paket **Free**.
2. Cloudflare memindai record DNS yang sudah ada. **Periksa daftarnya dengan teliti** dan bandingkan dengan
   DNS di panel lama (cPanel → Zone Editor, atau panel registrar). Pastikan semuanya ada:
   - `A` / `CNAME` untuk website (`@`, `www`)
   - `MX`, `TXT` (SPF/DKIM) untuk email. **Kalau ini hilang, email pondok berhenti.**
   - record lain (`mail`, `ftp`, `cpanel`, dll.)

   Tambahkan secara manual yang belum ada.
   > Untuk record yang mengarah ke hosting pondok, set awan oranye menjadi **abu-abu (DNS only)** dulu.
   > Itu perilaku yang paling mirip dengan kondisi sekarang, jadi paling aman.
3. Cloudflare memberi **2 nameserver**, misalnya `ada.ns.cloudflare.com` dan `bob.ns.cloudflare.com`.
4. Login ke **panel tempat domain `.ponpes.id` didaftarkan** (registrar resmi PANDI, misalnya Rumahweb,
   Niagahoster, IDwebhost, dll.) → menu **Nameserver** / *DNS Management* → ganti nameserver lama dengan
   dua nameserver Cloudflare → simpan.
5. Tunggu sampai status domain di Cloudflare menjadi **Active**. Biasanya 15 menit–beberapa jam, maksimal 24 jam.
   Cloudflare akan mengirim email.
6. Buka website pondok dan cek email untuk memastikan semuanya masih normal.

---

## Bagian 2 — Firebase, khusus FCM (±5 menit)

`google-services.json` sudah ada di repo (proyek `kita-project1`). Yang masih dibutuhkan hanya kunci untuk server:

1. https://console.firebase.google.com → proyek **kita-project1** → ⚙️ **Project settings** → tab **Service accounts**.
2. Klik **Generate new private key** → **Generate key**. Sebuah file `.json` akan terunduh.
3. Simpan file itu untuk Bagian 5, dengan nama **`firebase-service-account.json`**.
   **Rahasia, jangan diunggah ke GitHub.** File ini sudah masuk `.gitignore`.

---

## Bagian 3 — Cloudflare TURN (untuk video call)

1. Dashboard Cloudflare → menu **Realtime** (dulu bernama *Calls*) → **TURN Server** → **Create**.
   Nama menu bisa sedikit berbeda karena dashboard Cloudflare sering berubah.
2. Beri nama, misalnya `kita-turn` → **Create**.
3. Salin dua nilai ini (**API Token hanya ditampilkan sekali!**):
   - **Turn Token ID** → nanti diisi ke `CLOUDFLARE_TURN_KEY_ID`
   - **API Token** → nanti diisi ke `CLOUDFLARE_TURN_API_TOKEN`

Biaya: kuota gratis TURN Cloudflare sangat besar untuk dua orang. Relay hanya terpakai ketika koneksi
langsung antar-HP gagal, misalnya di 4G. Cek angka terbaru di halaman TURN tersebut.

---

## Bagian 4 — Buat Cloudflare Tunnel

1. Dashboard Cloudflare → **Zero Trust** → **Networks → Tunnels** → **Create a tunnel**.
   Saat pertama kali membuka Zero Trust, kamu diminta membuat nama tim dan memilih paket **Free**.
   Kadang Cloudflare meminta kartu/PayPal untuk verifikasi walau tetap gratis.
2. Pilih **Cloudflared** → beri nama `kita` → **Save tunnel**.
3. Di halaman instalasi, pilih OS komputermu. Ada perintah yang mengandung **token** panjang
   (diawali `eyJ...`). **Salin token-nya saja.**
4. **Next** → tab **Public Hostname** → isi:
   | Kolom | Isi |
   |---|---|
   | Subdomain | `kita` |
   | Domain | `minhajulmuttaqin.ponpes.id` |
   | Path | *(kosong)* |
   | Service Type | `HTTP` |
   | URL | Linux/Docker: **`kita:3000`** · Windows: **`localhost:3000`** |
5. **Save hostname**. Cloudflare otomatis membuat record DNS `kita` untuk tunnel ini.

---

## Bagian 5A — Menjalankan di Linux (Docker) ⭐

### 5A.1 Install Docker & Git
```bash
sudo apt update && sudo apt install -y git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER      # lalu logout & login lagi
```

### 5A.2 Ambil kode
```bash
git clone -b ccr-aaed630f-xwa218 https://github.com/imronx0918/projectpertama.git ~/kita
cd ~/kita/server
```

### 5A.3 Taruh kunci Firebase
Salin file dari Bagian 2 ke folder ini dengan nama persis `firebase-service-account.json`:
```bash
cp ~/Downloads/kita-project1-firebase-adminsdk-*.json ./firebase-service-account.json
chmod 644 firebase-service-account.json
```
> File ini **harus ada sebelum** `docker compose up`. Kalau tidak, Docker membuat *folder* dengan nama itu dan push tidak jalan.

### 5A.4 Isi `.env`
```bash
cp .env.example .env
docker compose build
docker compose run --rm --no-deps kita node dist/hashPin.js 140223   # PIN Imron (ganti!)
docker compose run --rm --no-deps kita node dist/hashPin.js 250798   # PIN Rofiatul (ganti!)
openssl rand -hex 32                                                  # untuk JWT_SECRET
nano .env
```
Isi:
```ini
JWT_SECRET=<hasil openssl>
PIN_HASH_IMRON=scrypt:...          # baris dari hashPin pertama
PIN_HASH_ROFIATUL=scrypt:...       # baris dari hashPin kedua
NICKNAME_IMRON=Mas Sayang
NICKNAME_ROFIATUL=Dek Rofi
CLOUDFLARE_TUNNEL_TOKEN=eyJ...     # Bagian 4
CLOUDFLARE_TURN_KEY_ID=...         # Bagian 3
CLOUDFLARE_TURN_API_TOKEN=...      # Bagian 3
```
Baris `PORT`, `HOST`, `DATA_DIR`, dan `FIREBASE_SERVICE_ACCOUNT` biarkan saja, karena `docker-compose.yml` sudah mengaturnya.
Simpan dengan `Ctrl+O`, `Enter`, lalu keluar dengan `Ctrl+X`.

### 5A.5 Jalankan
```bash
docker compose up -d
docker compose ps                 # kita & cloudflared harus "running"
docker compose logs -f            # Ctrl+C untuk keluar dari log
```
Di log `cloudflared` harus muncul `Registered tunnel connection`. Di dashboard Tunnels, status tunnel
`kita` menjadi **HEALTHY**.

Karena memakai `restart: unless-stopped`, keduanya **otomatis hidup lagi** setelah komputer restart.

---

## Bagian 5B — Menjalankan di Windows 10/11

Jalankan semua perintah di **PowerShell sebagai Administrator**.

### 5B.1 Install Node.js, Git, NSSM, cloudflared
```powershell
winget install OpenJS.NodeJS.LTS Git.Git NSSM.NSSM Cloudflare.cloudflared
```
Tutup PowerShell, buka lagi sebagai Administrator, lalu cek dengan `node -v`. Harus v22 atau lebih baru.

### 5B.2 Ambil kode & build
```powershell
git clone -b ccr-aaed630f-xwa218 https://github.com/imronx0918/projectpertama.git C:\kita
cd C:\kita\server
npm ci
npm run build
```

### 5B.3 Kunci Firebase & `.env`
Salin file dari Bagian 2 ke `C:\kita\server\firebase-service-account.json`, lalu:
```powershell
copy .env.example .env
npm run hash-pin -- 140223        # PIN Imron (ganti!)
npm run hash-pin -- 250798        # PIN Rofiatul (ganti!)
-join (1..64 | % { '{0:x}' -f (Get-Random -Max 16) })   # untuk JWT_SECRET
notepad .env
```
Isi `JWT_SECRET`, `PIN_HASH_IMRON`, `PIN_HASH_ROFIATUL`, `CLOUDFLARE_TURN_KEY_ID`, dan `CLOUDFLARE_TURN_API_TOKEN`.
`CLOUDFLARE_TUNNEL_TOKEN` **tidak perlu diisi** di Windows, karena dipakai langsung di 5B.5. Biarkan `HOST=127.0.0.1`.

Uji dulu secara manual:
```powershell
npm start
# di jendela PowerShell lain:  curl.exe http://localhost:3000/health   → {"ok":true}
# lalu Ctrl+C di jendela pertama
```

### 5B.4 Jadikan Windows Service (hidup otomatis walau belum login)
```powershell
mkdir C:\kita\server\data -Force
nssm install Kita "C:\Program Files\nodejs\node.exe" "--env-file=C:\kita\server\.env dist\index.js"
nssm set Kita AppDirectory C:\kita\server
nssm set Kita AppStdout C:\kita\server\data\server.log
nssm set Kita AppStderr C:\kita\server\data\server.log
nssm set Kita Start SERVICE_AUTO_START
nssm start Kita
```

### 5B.5 Pasang cloudflared sebagai service
```powershell
cloudflared.exe service install eyJ...TOKEN_DARI_BAGIAN_4...
```

### 5B.6 Jangan biarkan komputer tidur
```powershell
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0
powercfg /hibernate off
```
Atur juga **Settings → Windows Update → Advanced options → Active hours** agar restart otomatis terjadi
di jam kalian jarang telepon. Kedua service akan hidup lagi sendiri setelah restart.

---

## Bagian 6 — Uji dari luar

Dari laptop atau HP mana saja:
```bash
curl https://kita.minhajulmuttaqin.ponpes.id/health
# → {"ok":true}
```
Uji kredensial TURN (ganti `140223` dengan PIN Imron):
```bash
TOKEN=$(curl -s -X POST https://kita.minhajulmuttaqin.ponpes.id/auth/login \
  -H 'Content-Type: application/json' -d '{"who":"imron","pin":"140223"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -s https://kita.minhajulmuttaqin.ponpes.id/turn-credentials -H "Authorization: Bearer $TOKEN"
```
Harus muncul `turn:...cloudflare.com...` beserta `username` dan `credential`.
Kalau yang muncul hanya `stun:`, cek log server: ada pesan `[turn] Cloudflare gagal ...` yang menjelaskan sebabnya.

---

## Bagian 7 — Build APK & pasang di HP

Alamat server sudah terisi di `eas.json` dan `.env.example`. Di laptop, folder proyek (bukan `server/`):
```bash
cp .env.example .env              # EXPO_PUBLIC_API_URL=https://kita.minhajulmuttaqin.ponpes.id
npm install
npm i -g eas-cli
eas login
eas init
eas build --profile development --platform android
```
Pasang APK dari link/QR di **kedua HP**, lalu jalankan `npm start` dan scan QR dari app Kita.

Kalau sudah puas, buat APK final yang tidak butuh laptop: `eas build --profile preview --platform android`.

---

## Perawatan

**Update server**
- Linux: `cd ~/kita && git pull && cd server && docker compose up -d --build`
- Windows: `cd C:\kita && git pull && cd server && npm ci && npm run build && nssm restart Kita`

**Backup** (semua data: database + foto). Matikan server sebentar supaya database tidak sedang ditulis:
- Linux:
  ```bash
  cd ~/kita/server && docker compose stop kita
  docker compose cp kita:/app/data ./backup-$(date +%F)
  docker compose start kita
  ```
- Windows: `nssm stop Kita`, salin folder `C:\kita\server\data` ke flashdisk/Google Drive, lalu `nssm start Kita`.

## Kalau ada masalah
| Gejala | Cek |
|---|---|
| `curl .../health` error 1033 / 502 | Tunnel tidak tersambung: Linux `docker compose logs cloudflared`; Windows `Get-Service cloudflared` |
| 502 Bad Gateway | Server mati, atau URL Public Hostname salah (`kita:3000` untuk Docker, `localhost:3000` untuk Windows) |
| App: "Server belum bisa dihubungi" | `EXPO_PUBLIC_API_URL` di `.env`/`eas.json`; domain sudah **Active** di Cloudflare |
| Login/chat ditolak "challenge" | Cloudflare → Security: matikan *Bot Fight Mode* / *Under Attack Mode* untuk domain ini |
| Notifikasi/dering tidak muncul | Log server ada `[push] ...`; file `firebase-service-account.json` benar; matikan battery optimization di HP |
| Video call nyambung tapi hitam di 4G | Bagian 6: pastikan `turn-credentials` berisi server `turn:` |
| Website/email pondok bermasalah setelah pindah DNS | Bandingkan record DNS di Cloudflare dengan panel lama (Bagian 1 langkah 2) |
