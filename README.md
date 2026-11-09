# 💞 Kita — aplikasi komunikasi pribadi Imron & Rofiatul

Aplikasi Android eksklusif untuk dua orang: chat realtime, video/voice call P2P,
dan detail kecil yang terasa manis — tombol "Miss You" yang menggetarkan HP
dan menerbangkan puluhan hati, bubble pastel, serta layar telepon yang "bernapas".

**Stack:** Expo (Custom Dev Client) · TypeScript · NativeWind v4 · Zustand + MMKV ·
Reanimated 4 · Lottie · expo-haptics · react-native-webrtc · Notifee (notifikasi panggilan) ·
**server sendiri:** Node.js + Socket.io + SQLite di komputer sendiri via **Cloudflare Tunnel** ·
Cloudflare TURN · FCM (hanya push).

---

## 1. Arsitektur

```mermaid
flowchart LR
  subgraph HP_Imron[📱 HP Imron]
    A1[React Native UI] --> A2[Zustand + MMKV<br/>cache + outbox offline]
    A1 --> A3[react-native-webrtc]
  end
  subgraph HP_Rofi[📱 HP Rofiatul]
    B1[React Native UI] --> B2[Zustand + MMKV]
    B1 --> B3[react-native-webrtc]
  end
  CF[☁️ Cloudflare<br/>HTTPS kita.minhajulmuttaqin.ponpes.id]
  subgraph PC[🖥️ Komputer sendiri 24 jam]
    N[cloudflared<br/>tunnel keluar] --> S[Node.js<br/>Express + Socket.io]
    S --> D[(SQLite<br/>chat & panggilan)]
    S --> U[(uploads/<br/>foto)]
  end
  T[Cloudflare TURN]
  F[FCM Google<br/>gratis]

  A1 <-- WebSocket --> CF
  B1 <-- WebSocket --> CF
  CF <== tunnel ==> N
  S -- push high-priority --> F --> B1
  A3 <-. media P2P SRTP .-> B3
  A3 <-. relay jika NAT ketat .-> T <-.-> B3
```

**Semua data ada di server-mu.** Firebase hanya dipakai untuk **FCM**: satu-satunya jalur yang bisa
membangunkan HP Android yang terkunci atau app yang sudah dimatikan (WhatsApp/Telegram pun memakainya).
FCM gratis, cukup paket Spark, dan dikirim langsung dari server-mu.

### Server (`server/`)
| Bagian | Teknologi |
|---|---|
| Login PIN | Hash **scrypt** di `.env` → JWT 180 hari; terkunci 5 menit setelah 5x salah |
| Chat realtime, typing, read receipt | **Socket.io** (event `message:send`, `typing`, `read`, …) |
| Penyimpanan | **SQLite** (WAL) — satu file `data/kita.db`, mudah di-backup |
| Foto | `POST /upload` → `data/uploads/`, hanya bisa dibuka dengan token kalian |
| Signaling WebRTC | Socket.io + buffer ICE candidate di server |
| TURN | Endpoint `/turn-credentials` → kredensial dari **Cloudflare Realtime TURN** (atau coturn bila pakai VPS) |
| Push | `firebase-admin` → FCM, hanya saat app pasangan tidak sedang terbuka |

### Keandalan chat
- **Optimistic + outbox:** pesan langsung tampil, masuk *outbox* (disimpan di MMKV), lalu dikirim.
  Saat offline, pesan tetap aman dan **dikirim ulang otomatis** saat tersambung, walau app sempat ditutup.
- **Idempotent:** ID pesan dibuat di HP (UUID), jadi kiriman ulang tidak pernah menjadi duplikat.
- **Sync saat reconnect:** `messages:sync {since}` mengambil pesan yang terlewat selama offline.
- **Read receipt murah:** cukup simpan `last_read` per user, bukan status per pesan.

---

## 2. Flow signaling WebRTC

```mermaid
sequenceDiagram
  autonumber
  participant I as 📱 Imron (caller)
  participant S as Server (Socket.io)
  participant F as FCM
  participant R as 📱 Rofiatul (callee)
  participant TURN as Cloudflare TURN

  I->>S: GET /turn-credentials (saat login)
  S-->>I: iceServers + kredensial HMAC (TTL 6 jam)
  I->>I: getUserMedia → createOffer → setLocalDescription
  I->>S: call:create {offer}
  S->>R: call:incoming (jika tersambung)
  S->>F: data-only, priority HIGH
  alt App terbuka
    R->>R: layar Incoming custom + ringtone
  else HP terkunci / app mati
    F->>R: Headless JS → notifikasi panggilan "Kita" layar penuh (Notifee)
    R->>S: tersambung → server mengirim ulang panggilan yang masih berdering
  end
  R->>S: call:get + call:candidates (ICE yang sudah di-buffer)
  R->>R: setRemoteDescription(offer) → createAnswer
  R->>S: call:answer
  S-->>I: call:update {answer} → setRemoteDescription
  I-->>R: Trickle ICE lewat call:ice (dua arah)
  I-->>R: Media P2P langsung — atau via TURN (relay)
  Note over I,R: call:status ended → keduanya cleanup; masih berdering → FCM call_cancelled
```

Detail penting:
- **Buffer ICE di server:** HP penerima yang baru "dibangunkan" push belum terhubung saat candidate pertama
  dikirim. Server menyimpannya dan menyerahkannya lewat `call:candidates`.
- Di `src/services/callManager.ts`: antrian candidate sebelum `remoteDescription`, timeout dering 45 detik,
  grace period 10 detik saat `disconnected`, dan `finish()` yang idempotent.
- Server memvalidasi identitas: penelepon tidak bisa dipalsukan, hanya penerima yang bisa mengangkat.

### STUN vs TURN — kenapa butuh dua-duanya
| | STUN | TURN |
|---|---|---|
| Fungsi | Memberi tahu HP "IP publikku berapa" | Me-*relay* media jika P2P mustahil |
| Biaya | Hampir nol | Bandwidth server (video ±1–2 Mbps) |
| Kapan perlu | Selalu (fast path) | NAT simetris / CGNAT — **sangat umum di operator seluler Indonesia** |

Tanpa TURN, video call di 4G sering "nyambung tapi hitam/tanpa suara". Karena server berjalan di belakang
**Cloudflare Tunnel** (yang hanya meneruskan HTTP/WebSocket, bukan UDP), TURN memakai **Cloudflare Realtime TURN**:
- Server memanggil API Cloudflare untuk membuat kredensial berumur pendek (6 jam), lalu menyimpannya di cache.
  API token hanya ada di server, tidak pernah ada di APK.
- Kalau API Cloudflare gagal, server otomatis mundur ke STUN saja, jadi app tetap jalan.
- Pindah ke VPS kelak? Isi `TURN_SECRET`/`TURN_HOST` di `.env`, dan server memakai coturn sendiri
  ([`docs/DEPLOY-VPS.md`](docs/DEPLOY-VPS.md)).

---

## 3. Setup perintah

> Repo ini sudah berisi semua file. Jika ingin membangun ulang dari nol, urutannya seperti ini:

```bash
# 1) Proyek Expo + TypeScript
npx create-expo-app@latest kita --template blank-typescript
cd kita

# 2) Dev Client (WAJIB: WebRTC, Notifee, MMKV, Firebase adalah native module → tidak jalan di Expo Go)
npx expo install expo-dev-client

# 3) Animasi, efek & UI
npx expo install react-native-reanimated react-native-worklets lottie-react-native expo-haptics \
  expo-blur expo-linear-gradient expo-image expo-image-picker expo-font expo-crypto \
  react-native-gesture-handler react-native-safe-area-context react-native-svg \
  react-native-keyboard-controller @expo/vector-icons
npx expo install @expo-google-fonts/nunito @expo-google-fonts/dancing-script

# 4) NativeWind v4 (Tailwind untuk RN)
npx expo install nativewind tailwindcss@^3.4.17
npx tailwindcss init   # lalu pakai tailwind.config.js dari repo ini

# 5) State
npm i zustand react-native-mmkv@^3

# 6) WebRTC + panggilan background
npm i react-native-webrtc react-native-incall-manager @notifee/react-native
npm i @config-plugins/react-native-webrtc
npx expo install expo-updates expo-splash-screen

# 7) Realtime ke server sendiri + FCM (hanya push)
npm i socket.io-client
npx expo install @react-native-firebase/app @react-native-firebase/messaging

# 8) Selaraskan semua versi dengan SDK Expo yang terpasang
npx expo install --fix
```

### Deploy & menjalankan
📘 **Panduan lengkap langkah demi langkah: [`docs/DEPLOY.md`](docs/DEPLOY.md)**: pindah DNS ke Cloudflare, Firebase
(khusus FCM), Cloudflare TURN, Cloudflare Tunnel, menjalankan server di **Linux (Docker)** atau **Windows**,
lalu build APK. Alternatif dengan VPS: [`docs/DEPLOY-VPS.md`](docs/DEPLOY-VPS.md).

Ringkasnya:
```bash
# Server (komputer 24 jam, Linux + Docker)
cd server && cp .env.example .env   # isi JWT, hash PIN, token Tunnel & TURN Cloudflare
docker compose up -d --build        # server Kita + cloudflared

# App (di laptop)
cp .env.example .env                # EXPO_PUBLIC_API_URL=https://kita.minhajulmuttaqin.ponpes.id
npm install
eas build --profile development --platform android
npm start
```

---

## 4. Panduan visual yang diterapkan

| Elemen | Implementasi |
|---|---|
| Palet | Background `#FDFBF7` → `#F4F4F9`; bubble Rofiatul `#FFD1DC`, bubble Imron `#AEC6CF` (berdasarkan **pengirim**, bukan kiri/kanan) |
| Bentuk | Bubble `rounded-3xl` + "ekor" `rounded-*-md` hanya di pesan terakhir tiap rangkaian; header & composer `rounded-[28–30px]` |
| Bayangan | `boxShadow` berwarna (RN New Arch) — bayangan bubble memakai warna bubble itu sendiri, terasa melayang, bukan abu-abu |
| Glassmorphism | `expo-blur` dengan `dimezisBlurView` (blur asli Android) pada header, composer, dock kontrol call |
| Tipografi | Nunito (bulat, ramah) + Dancing Script untuk nama panggilan |
| Miss You | Idle berdetak "lub-dub", tekan → haptic pola detak jantung + 30 hati Lottie terbang dengan lintasan sinus (Reanimated). Pasangan ikut menerima getaran & hujan hati |
| Keyboard | `react-native-keyboard-controller`: animasi frame-synced di UI thread; padding gesture-bar menyusut mulus mengikuti progress keyboard |
| Call screen | Gradient crossfade "bernapas" 5,2 detik + orb cahaya, riak cincin di avatar, tombol Angkat berdenyut dengan glow, PiP kamera bisa dilempar ke sudut |

---

## 5. Struktur folder
```
App.tsx · index.ts (FCM background handler)
src/
  config/couple.ts          profil, nickname, warna bubble
  theme/tokens.ts           palet, gradien, bayangan, pegas
  components/               FloatingHearts, MissYouButton, MessageBubble, TypingIndicator,
                            GradientAvatar, GlowButton, BreathingGradient, HeartbeatRings
  screens/                  LoginScreen, ChatScreen, CallScreen
  services/                 chatService, signaling, callManager, callNotifications, iceServers, push, auth
  lib/                      api (REST), socket (Socket.io), storage (MMKV), haptics
  store/                    useAuthStore, useChatStore (MMKV), useCallStore
  hooks/                    useChatSync, usePartnerTyping, useCallTimer, useAppBootstrap
assets/lottie/heart.json    animasi hati "pop" + kilau (tint per partikel via colorFilters)
server/                     Node.js: Express + Socket.io + SQLite + FCM + kredensial TURN
server/docker-compose.yml   server + Cloudflare Tunnel dalam satu perintah
docs/DEPLOY.md              panduan deploy (komputer sendiri + Cloudflare Tunnel)
docs/DEPLOY-VPS.md          alternatif: VPS + Nginx + coturn
deploy/, docs/coturn/       konfigurasi Nginx, systemd & coturn (untuk jalur VPS)
```

---

## 6. Catatan jujur & langkah berikutnya
- **Sudut membulat pada video Android:** `RTCView` memakai `SurfaceView` yang tidak selalu
  ter-*clip* oleh `borderRadius`. PiP sudah dibingkai gradien, namun di beberapa HP sudut video
  bisa tetap kotak.
- **Notifikasi layar penuh (Android 14+):** kalau panggilan masuk hanya muncul sebagai notifikasi kecil saat HP
  terkunci, aktifkan *Pengaturan → Aplikasi → Kita → Notifikasi layar penuh*.
- **Xiaomi/Oppo/Vivo:** aktifkan *Autostart* & matikan battery optimization untuk Kita, kalau tidak
  FCM bisa ditahan saat HP tidur.
- **ICE restart** (renegosiasi saat jaringan berpindah) belum diimplementasikan; saat ini ada grace
  period 10 detik lalu panggilan diakhiri.
- Ide berikutnya: viewer foto full-screen dengan pinch-zoom, voice note, "hari ke-N bersama" di header.
