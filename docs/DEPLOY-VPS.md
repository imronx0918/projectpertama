# 🖥️ Panduan Deploy — VPS (alternatif)

> Panduan utama sekarang memakai **Cloudflare Tunnel**: lihat [DEPLOY.md](DEPLOY.md). Panduan ini untuk jika kelak kamu menyewa VPS (Nginx + coturn sendiri). Di `.env` isi `TURN_SECRET` & `TURN_HOST`, kosongkan variabel `CLOUDFLARE_TURN_*`.

```
HP Imron ◄──┐                                   ┌──► HP Rofiatul
            │  HTTPS + WebSocket (443)          │
            ├────────────► VPS-mu ◄─────────────┤
            │   Nginx → Node.js (chat, login,   │
            │           foto, signaling)        │
            │   coturn (TURN, port 3478/5349)   │
            │                                   │
            └──── FCM (Google, gratis) ◄────────┘  hanya untuk "membangunkan" HP
```

Yang kamu butuhkan:
- **VPS Ubuntu 22.04/24.04** dengan akses root (1 vCPU / 1 GB RAM sudah cukup). Lokasi Jakarta/Singapura paling bagus.
- **Domain:** `kita.minhajulmuttaqin.ponpes.id`
- **Akun Google** untuk Firebase. Hanya dipakai untuk FCM, paket gratis Spark.

Domain `kita.minhajulmuttaqin.ponpes.id` sudah terisi di semua perintah & konfigurasi. Yang perlu kamu ganti hanya `IP_PUBLIK_VPS` dengan IP VPS-mu.

---

## Bagian 1 — Firebase, khusus FCM (±5 menit, gratis)

1. Buka https://console.firebase.google.com → **Create a project** → nama `kita-app` → Analytics boleh dimatikan.
2. Klik ikon **Android** → package name **`com.imron.kita`** → **Register app** → **Download `google-services.json`**.
   Simpan file itu di folder utama proyek (sejajar `package.json`). Langkah berikutnya di wizard boleh di-*skip*.
3. ⚙️ **Project settings → Service accounts → Generate new private key**.
   File JSON yang terunduh adalah "kunci" agar server-mu boleh mengirim push. Nanti diunggah ke VPS (Bagian 3).
   **Jangan pernah commit file ini ke GitHub.**

Itu saja. Authentication, Firestore, Storage, dan paket Blaze **tidak perlu**.

---

## Bagian 2 — Siapkan VPS

### 2.1 Arahkan domain
Di panel DNS `minhajulmuttaqin.ponpes.id` (biasanya cPanel/panel registrar PANDI), buat **A record**:
```
kita.minhajulmuttaqin.ponpes.id  →  IP_PUBLIK_VPS
```
Cek dari laptop dengan `ping kita.minhajulmuttaqin.ponpes.id`. IP yang muncul harus IP VPS-mu (propagasi bisa 1–30 menit).

### 2.2 Install software
Login ke VPS (`ssh root@IP_PUBLIK_VPS`), lalu jalankan:
```bash
apt update && apt upgrade -y

# Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs git nginx coturn certbot python3-certbot-nginx build-essential

node -v    # harus v22.x
```
`build-essential` dibutuhkan untuk meng-compile `better-sqlite3`, database SQLite yang menyimpan chat.

### 2.3 Firewall
```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'          # 80 & 443 (API + WebSocket)
ufw allow 3478                  # TURN/STUN (udp+tcp)
ufw allow 5349/tcp              # TURN over TLS
ufw allow 49152:65535/udp       # relay media video call
ufw enable
```
Kalau VPS-mu punya *firewall* di panel provider (AWS Security Group, GCP, Biznet, IDCloudHost, dll.), **buka port yang sama di sana juga**.

---

## Bagian 3 — Deploy server Node.js

### 3.1 Ambil kode
```bash
useradd --system --home-dir /opt/kita --shell /usr/sbin/nologin kita
git clone -b ccr-aaed630f-xwa218 https://github.com/imronx0918/projectpertama.git /opt/kita
cd /opt/kita/server
npm ci
npm run build
```

### 3.2 Buat hash PIN
PIN tidak disimpan mentah. Server hanya menyimpan hash-nya.
```bash
npm run hash-pin -- 140223     # ganti dengan PIN Imron
npm run hash-pin -- 250798     # ganti dengan PIN Rofiatul
```
Tiap perintah mencetak satu baris seperti `scrypt:AbC...:XyZ...`. Salin keduanya.

### 3.3 Isi konfigurasi `.env`
```bash
cp .env.example .env
openssl rand -hex 32           # → untuk JWT_SECRET
openssl rand -hex 32           # → untuk TURN_SECRET
nano .env
```
Isi seperti ini:
```ini
PORT=3000
HOST=127.0.0.1
DATA_DIR=./data
JWT_SECRET=<hasil openssl pertama>
PIN_HASH_IMRON=scrypt:....      # dari 3.2
PIN_HASH_ROFIATUL=scrypt:....
NICKNAME_IMRON=Mas Sayang
NICKNAME_ROFIATUL=Dek Rofi
TURN_SECRET=<hasil openssl kedua>
TURN_HOST=kita.minhajulmuttaqin.ponpes.id
FIREBASE_SERVICE_ACCOUNT=/opt/kita/server/firebase-service-account.json
```
Simpan dengan `Ctrl+O`, `Enter`, lalu keluar dengan `Ctrl+X`.

### 3.4 Unggah kunci Firebase (dari laptop)
```bash
scp ~/Downloads/kita-app-firebase-adminsdk-xxxx.json root@IP_PUBLIK_VPS:/opt/kita/server/firebase-service-account.json
```

### 3.5 Atur izin file
```bash
mkdir -p /opt/kita/server/data
chown -R kita:kita /opt/kita
chmod 600 /opt/kita/server/.env /opt/kita/server/firebase-service-account.json
```

### 3.6 Jalankan sebagai service (otomatis hidup lagi saat reboot/crash)
```bash
cp /opt/kita/deploy/systemd/kita.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now kita
systemctl status kita          # harus "active (running)"
curl http://127.0.0.1:3000/health   # → {"ok":true}
```
Log bisa dilihat dengan `journalctl -u kita -f`.

---

## Bagian 4 — Nginx + HTTPS

```bash
cp /opt/kita/deploy/nginx/kita.conf /etc/nginx/sites-available/kita
ln -s /etc/nginx/sites-available/kita /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

certbot --nginx -d kita.minhajulmuttaqin.ponpes.id     # isi email, setujui → HTTPS aktif + auto-renew
```
Uji dari laptop:
```bash
curl https://kita.minhajulmuttaqin.ponpes.id/health    # → {"ok":true}
```

---

## Bagian 5 — coturn (TURN untuk video call)

### 5.1 Sertifikat untuk TURNS
coturn berjalan sebagai user `turnserver`, yang tidak boleh membaca folder Let's Encrypt. Salin sertifikatnya, dan otomatis salin ulang tiap kali diperbarui:
```bash
cat > /etc/letsencrypt/renewal-hooks/deploy/coturn.sh <<'EOF'
#!/bin/sh
mkdir -p /etc/coturn/certs
cp /etc/letsencrypt/live/kita.minhajulmuttaqin.ponpes.id/fullchain.pem /etc/coturn/certs/
cp /etc/letsencrypt/live/kita.minhajulmuttaqin.ponpes.id/privkey.pem /etc/coturn/certs/
chown -R turnserver:turnserver /etc/coturn/certs
systemctl restart coturn
EOF
chmod +x /etc/letsencrypt/renewal-hooks/deploy/coturn.sh
/etc/letsencrypt/renewal-hooks/deploy/coturn.sh
```

### 5.2 Konfigurasi
```bash
cp /opt/kita/docs/coturn/turnserver.conf /etc/turnserver.conf
nano /etc/turnserver.conf
```
Ubah bagian berikut:
- `external-ip=` → IP publik VPS
- `static-auth-secret=` → **sama persis** dengan `TURN_SECRET` di `.env`
- `cert=` dan `pkey=` sudah mengarah ke `/etc/coturn/certs/` (hasil langkah 5.1)

```bash
sed -i 's/#TURNSERVER_ENABLED=1/TURNSERVER_ENABLED=1/' /etc/default/coturn
systemctl enable --now coturn
systemctl restart coturn
```

### 5.3 Uji TURN
1. Ambil kredensial sementara (butuh token login. Cara paling mudah: login di app, atau uji via `curl` ke `/auth/login`).
   ```bash
   TOKEN=$(curl -s -X POST https://kita.minhajulmuttaqin.ponpes.id/auth/login \
     -H 'Content-Type: application/json' -d '{"who":"imron","pin":"140223"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
   curl -s https://kita.minhajulmuttaqin.ponpes.id/turn-credentials -H "Authorization: Bearer $TOKEN"
   ```
2. Buka https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/
3. Masukkan `turn:kita.minhajulmuttaqin.ponpes.id:3478` beserta *username* dan *credential* dari langkah 1 → **Gather candidates**.
4. Kalau muncul baris bertipe **`relay`**, TURN sudah berfungsi ✅.

---

## Bagian 6 — Build APK & pasang di HP

### 6.1 Arahkan app ke server-mu
Di laptop, folder proyek:
```bash
cp .env.example .env
# sudah berisi EXPO_PUBLIC_API_URL=https://kita.minhajulmuttaqin.ponpes.id
```
`eas.json` juga sudah mengarah ke `https://kita.minhajulmuttaqin.ponpes.id`.

### 6.2 `google-services.json`
File ini **sudah ada di repo** (proyek Firebase `kita-project1`), jadi EAS otomatis memakainya. Tidak ada langkah tambahan.
```bash
npm install
npm i -g eas-cli
eas login
eas init
```
> Isi file ini bukan rahasia besar (setiap APK Android memang membawanya). Kalau repo-mu **publik**, batasi
> API key-nya di Google Cloud Console → *APIs & Services → Credentials* → pilih *Android apps* →
> package `com.imron.kita` + SHA-1 dari `eas credentials`.
>
> Yang **benar-benar rahasia** adalah *service account* (Bagian 1 langkah 3): file itu hanya boleh ada di VPS.

### 6.3 Build dev client (untuk mencoba & mengembangkan)
```bash
eas build --profile development --platform android
```
Tunggu 10–20 menit, lalu pasang APK dari link/QR yang muncul di **kedua HP**. Setelah itu:
```bash
npm start            # atau: npm start -- --tunnel (kalau HP beda jaringan)
```
Buka app **Kita** di HP → scan QR → login dengan PIN.

### 6.4 Build final (tanpa laptop)
```bash
eas build --profile preview --platform android
```
Pasang APK ini di kedua HP. Selesai 💞

---

## Update server di kemudian hari
```bash
cd /opt/kita && sudo -u kita git pull
cd server && sudo -u kita npm ci && sudo -u kita npm run build
systemctl restart kita
```

## Backup
Semua data ada di **satu folder**: `/opt/kita/server/data/` (`kita.db` + `uploads/`).
```bash
# contoh cron harian jam 03:00 → /root/backup
mkdir -p /root/backup
echo '0 3 * * * root sqlite3 /opt/kita/server/data/kita.db ".backup /root/backup/kita-$(date +\%F).db" && tar czf /root/backup/uploads-$(date +\%F).tgz -C /opt/kita/server/data uploads' > /etc/cron.d/kita-backup
apt install -y sqlite3
```

## Kalau ada masalah
| Gejala | Cek |
|---|---|
| App: "Server belum bisa dihubungi" | `curl https://kita.minhajulmuttaqin.ponpes.id/health`; cek `EXPO_PUBLIC_API_URL`; `systemctl status kita` |
| Chat tidak realtime | Blok `location /socket.io/` di Nginx (header `Upgrade`) |
| Notifikasi/dering tidak muncul | `journalctl -u kita \| grep push`; pastikan path service account benar; matikan battery optimization di HP |
| Video call nyambung tapi hitam di 4G | TURN: uji di Bagian 5.3; port UDP 49152–65535 terbuka di firewall provider |
| Login terkunci | Tunggu 5 menit (5x salah PIN), atau `systemctl restart kita` |
