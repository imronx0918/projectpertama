# 💞 Kita — aplikasi komunikasi pribadi Imron & Rofiatul

Aplikasi Android eksklusif untuk dua orang: chat realtime, video/voice call P2P,
dan detail kecil yang terasa manis — tombol "Miss You" yang menggetarkan HP
dan menerbangkan puluhan hati, bubble pastel, serta layar telepon yang "bernapas".

**Stack:** Expo (Custom Dev Client) · TypeScript · NativeWind v4 · Zustand + MMKV ·
Reanimated 4 · Lottie · expo-haptics · Firebase (Auth, Firestore, Storage, FCM, Functions) ·
react-native-webrtc · CallKeep · coturn (TURN).

---

## 1. Arsitektur

```mermaid
flowchart LR
  subgraph HP_Imron[📱 HP Imron]
    A1[React Native UI] --> A2[Zustand + MMKV]
    A1 --> A3[react-native-webrtc]
  end
  subgraph HP_Rofi[📱 HP Rofiatul]
    B1[React Native UI] --> B2[Zustand + MMKV]
    B1 --> B3[react-native-webrtc]
  end
  subgraph Firebase
    F1[(Firestore<br/>chat + signaling)]
    F2[(Storage<br/>foto)]
    F3[Cloud Functions]
    F4[FCM]
  end
  T[(coturn<br/>STUN/TURN)]

  A1 <--> F1
  B1 <--> F1
  A1 --> F2
  F1 -- trigger --> F3 --> F4 -- push high-priority --> B1
  A3 <-. media P2P SRTP .-> B3
  A3 <-. relay jika NAT ketat .-> T <-.-> B3
```

### Kenapa Firestore, bukan Socket.io?
Untuk dua pengguna, Firestore memberi semuanya tanpa server yang harus dirawat:
listener realtime, **offline cache + latency compensation** (pesan langsung tampil,
sync otomatis saat sinyal kembali), trigger Cloud Functions untuk push, dan
Security Rules yang mengunci data hanya untuk dua UID. Socket.io butuh server
yang selalu hidup *dan* tetap butuh FCM untuk membangunkan HP yang terkunci.

### Struktur data
```
rooms/kita                         { typing: {imron, rofiatul}, lastRead: {imron, rofiatul} }
rooms/kita/messages/{id}           { senderId, type: text|image|love, text?, imageUrl?, createdAt }
users/{imron|rofiatul}             { fcmToken }
calls/{callId}                     { callerId, calleeId, kind, status, offer, answer? }
calls/{callId}/callerCandidates    ICE candidates penelepon
calls/{callId}/calleeCandidates    ICE candidates penerima
```
- **Read receipt** murah: bukan 1 write per pesan, cukup `lastRead[me] = serverTimestamp()`.
  Pesan dianggap dibaca jika `createdAt <= lastRead[pasangan]`.
- **Typing indicator** di-throttle (maks 1 write / 3 detik) dan padam sendiri setelah 6 detik
  memakai waktu *terima* lokal → kebal clock skew antar HP.

---

## 2. Flow signaling WebRTC

```mermaid
sequenceDiagram
  autonumber
  participant I as 📱 Imron (caller)
  participant FS as Firestore
  participant CF as Cloud Function
  participant R as 📱 Rofiatul (callee)
  participant TURN as coturn

  I->>CF: turnCredentials() (callable, saat login)
  CF-->>I: iceServers + kredensial HMAC (TTL 6 jam)
  I->>I: getUserMedia → createOffer → setLocalDescription
  I->>FS: set calls/{id} {offer, status: ringing}
  FS-->>CF: onCallCreated
  CF->>R: FCM data-only, priority HIGH
  alt App terbuka
    FS-->>R: listener → layar Incoming custom + ringtone
  else HP terkunci / app mati
    R->>R: Headless JS → CallKeep.displayIncomingCall (UI sistem)
  end
  R->>R: Angkat → getUserMedia → setRemoteDescription(offer)
  R->>R: createAnswer → setLocalDescription
  R->>FS: update calls/{id} {answer, status: accepted}
  FS-->>I: answer → setRemoteDescription
  par Trickle ICE
    I->>FS: callerCandidates/*
    FS-->>R: addIceCandidate
  and
    R->>FS: calleeCandidates/*
    FS-->>I: addIceCandidate
  end
  I-->>R: Media P2P langsung (host/srflx) — atau via TURN (relay)
  Note over I,R: Salah satu menutup → status: ended → keduanya cleanup
```

Detail penting yang sudah di-handle di `src/services/callManager.ts`:
- **Antrian ICE candidate** yang datang sebelum `remoteDescription` di-set.
- **Timeout dering 45 detik** → status `missed`.
- **Grace period 10 detik** saat `disconnected` (pindah WiFi ↔ 4G) sebelum menyerah.
- **`finish()` idempotent** — aman dipanggil bersamaan oleh listener Firestore, CallKeep, dan tombol.
- Penelepon membatalkan saat masih berdering → Cloud Function `onCallUpdated` mengirim
  `call_cancelled` agar dering CallKeep di HP penerima berhenti.

### STUN vs TURN — kenapa butuh dua-duanya
| | STUN | TURN |
|---|---|---|
| Fungsi | Memberi tahu HP "IP publikku berapa" | Me-*relay* media jika P2P mustahil |
| Biaya | Hampir nol | Bandwidth server (video ±1–2 Mbps) |
| Kapan perlu | Selalu (fast path) | NAT simetris / CGNAT — **sangat umum di operator seluler Indonesia** |

Tanpa TURN, video call di 4G sering "nyambung tapi hitam/tanpa suara". Karena itu:
1. Pasang **coturn** di VPS kecil Jakarta/Singapura — konfigurasi siap pakai di
   [`docs/coturn/turnserver.conf`](docs/coturn/turnserver.conf).
2. Gunakan **kredensial berumur pendek** (`use-auth-secret`): secret hanya ada di VPS dan
   Cloud Function `turnCredentials`, tidak pernah ada di APK.
3. Sediakan `turns:` di port 5349 (TLS) agar tembus Wi-Fi kantor/kampus yang memblokir UDP.

```bash
# Di VPS (Ubuntu)
sudo apt install coturn certbot
sudo certbot certonly --standalone -d turn.domainkamu.com
sudo cp docs/coturn/turnserver.conf /etc/turnserver.conf   # edit external-ip, realm, secret
sudo sed -i 's/#TURNSERVER_ENABLED=1/TURNSERVER_ENABLED=1/' /etc/default/coturn
sudo ufw allow 3478 && sudo ufw allow 5349 && sudo ufw allow 49152:65535/udp
sudo systemctl restart coturn
```
Uji di <https://webrtc.github.io/samples/src/content/peerconnection/trickle-ice/> — harus muncul candidate bertipe `relay`.

---

## 3. Setup perintah

> Repo ini sudah berisi semua file. Jika ingin membangun ulang dari nol, urutannya seperti ini:

```bash
# 1) Proyek Expo + TypeScript
npx create-expo-app@latest kita --template blank-typescript
cd kita

# 2) Dev Client (WAJIB: WebRTC, CallKeep, MMKV, Firebase adalah native module → tidak jalan di Expo Go)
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
npm i react-native-webrtc react-native-callkeep react-native-incall-manager
npm i @config-plugins/react-native-webrtc @config-plugins/react-native-callkeep

# 7) Firebase (native SDK — dibutuhkan untuk FCM background handler)
npx expo install @react-native-firebase/app @react-native-firebase/auth \
  @react-native-firebase/firestore @react-native-firebase/storage \
  @react-native-firebase/messaging @react-native-firebase/functions

# 8) Selaraskan semua versi dengan SDK Expo yang terpasang
npx expo install --fix
```

### Menjalankan repo ini
```bash
npm install
npx expo install --fix                  # menyesuaikan versi bila SDK Expo-mu lebih baru

# Letakkan google-services.json (Firebase Console → Project settings → Android app com.imron.kita)
npx expo prebuild --platform android --clean
npx expo run:android                    # build dev client ke HP via USB
# atau tanpa Android Studio:
npx eas build --profile development --platform android

npm start                               # Metro untuk dev client
```

### Setup Firebase (sekali saja)
1. Buat proyek Firebase, tambahkan app Android `com.imron.kita`, unduh `google-services.json` ke root.
2. **Authentication → Email/Password → Add user** (tanpa halaman register):
   - `imron@kita.local` · password `kita#<PIN 6 digit Imron>`
   - `rofiatul@kita.local` · password `kita#<PIN 6 digit Rofiatul>`
3. Salin kedua **UID** ke `firestore.rules` & `storage.rules` (ganti `UID_IMRON`, `UID_ROFIATUL`).
4. Deploy backend:
   ```bash
   npm i -g firebase-tools && firebase login && firebase use --add
   firebase functions:secrets:set TURN_SECRET        # sama dengan static-auth-secret coturn
   echo "TURN_HOST=turn.domainkamu.com" > functions/.env
   (cd functions && npm install)
   firebase deploy --only firestore:rules,storage,functions
   ```
5. Ubah nickname/avatar di `src/config/couple.ts` (dan `NICKNAMES` di `functions/src/index.ts`).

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
  services/                 chatService, signaling, callManager, callkeep, iceServers, push, auth
  store/                    useAuthStore, useChatStore (MMKV), useCallStore
  hooks/                    useChatSync, usePartnerTyping, useCallTimer, useAppBootstrap
assets/lottie/heart.json    animasi hati "pop" + kilau (tint per partikel via colorFilters)
functions/                  Cloud Functions: push panggilan & chat, kredensial TURN
docs/coturn/                konfigurasi TURN server
```

---

## 6. Catatan jujur & langkah berikutnya
- **Sudut membulat pada video Android:** `RTCView` memakai `SurfaceView` yang tidak selalu
  ter-*clip* oleh `borderRadius`. PiP sudah dibingkai gradien, namun di beberapa HP sudut video
  bisa tetap kotak.
- **Lockscreen:** CallKeep memakai UI telepon sistem. Untuk menampilkan layar custom di atas
  lockscreen, tambahkan `android:showWhenLocked` / `turnScreenOn` pada `MainActivity` lewat config plugin.
- **Xiaomi/Oppo/Vivo:** aktifkan *Autostart* & matikan battery optimization untuk Kita, kalau tidak
  FCM bisa ditahan saat HP tidur.
- **ICE restart** (renegosiasi saat jaringan berpindah) belum diimplementasikan; saat ini ada grace
  period 10 detik lalu panggilan diakhiri.
- Ide berikutnya: viewer foto full-screen dengan pinch-zoom, voice note, "hari ke-N bersama" di header.
