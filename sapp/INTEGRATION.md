# Panduan Integrasi SAPP ke Aplikasi Manajemen Sekolah

Dokumen ini menjelaskan cara memindahkan SAPP dari mode **standalone lokal (SQLite)** ke **server sekolah (MySQL/MariaDB)**, lalu menyambungkannya ke **session login** aplikasi utama.

> Semua langkah di sini sudah diuji di MariaDB 10.11: skema (Opsi A dan B), seeder, transfer data dari SQLite, uji ujung-ke-ujung, dan pemasangan di sub-path.

---

## 1. Prinsip arsitektur

```
┌──────────── UI (app/, components/) ────────────┐
│ form · workspace · cetak · riwayat · pengaturan │
└───────────────┬─────────────────────────────────┘
                │ fetch /api/v1/* (lewat withBase)
┌───────────────▼────────────┐     ┌──────────────────────────────┐
│ REST API  app/api/v1/*     │────▶│ lib/integration/adapter.ts   │◀── SATU-SATUNYA titik sambung
│ (handler: auth + scope)    │     │ guru · sekolah · auth · scope │    ke aplikasi utama
└───────────────┬────────────┘     └──────────────────────────────┘
                │
┌───────────────▼───────────────────────────────────────────────┐
│ lib/generator (pipeline, perencana, dokumen) · lib/ai · export │  ← murni, tanpa tahu soal login/DB utama
└───────────────┬───────────────────────────────────────────────┘
                │ Prisma
┌───────────────▼──────────────┐
│ tabel sapp_*  (SQLite/MySQL)  │
└──────────────────────────────┘
```

- **Tabel ber-prefix `sapp_`** (`@@map`), jadi aman dipasang di database yang sama dengan aplikasi utama.
- **Skema portabel.** Hanya tipe `String/Int/Boolean/DateTime`, tanpa enum atau `Json` native, tanpa default pada kolom TEXT. Native type MySQL ditulis sebagai komentar `// @db.*` dan diaktifkan oleh skrip generator.
- **Modul lain tidak tahu siapa yang login.** Identitas guru, sekolah, otorisasi, dan kepemilikan data hanya ditentukan oleh `src/lib/integration/adapter.ts`.

## 2. Pindah database: SQLite → MySQL/MariaDB

Prasyarat: MySQL 5.7+/8.x atau MariaDB 10.3+, InnoDB, `utf8mb4`. Atur `max_allowed_packet` minimal 16M, karena satu dokumen Modul Ajar bisa lebih dari 100 KB dan logo kop disimpan sebagai data URL.

### 2.1 Cadangkan data lokal (jika ada)

Masih di SQLite, jalankan:

```bash
npm run data:export -- sapp-data.json
```

Perintah ini mengekspor identitas sekolah, profil guru, referensi daftar isi, perangkat, dan dokumen. Data referensi (mapel, CP, konsentrasi, katalog) tidak ikut karena akan diisi ulang oleh seeder.

### 2.2 Siapkan database

```sql
CREATE DATABASE sapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;   -- lewati bila memakai DB aplikasi utama
CREATE USER 'sapp'@'%' IDENTIFIED BY 'ganti-password';
GRANT ALL ON sapp.* TO 'sapp'@'%';
```

### 2.3 Buat skema MySQL

```bash
npm run db:mysql-schema          # → prisma/schema.mysql.prisma (native type @db.* diaktifkan)
```

Lalu pilih salah satu opsi berikut.

**Opsi A: database khusus SAPP (disarankan).** Jadikan skema MySQL sebagai skema utama, lalu buat baseline migrasi baru:

```bash
cp prisma/schema.mysql.prisma prisma/schema.prisma
rm -rf prisma/migrations                     # migrasi lama khusus SQLite
# .env → DATABASE_URL="mysql://sapp:ganti-password@127.0.0.1:3306/sapp"
npx prisma migrate dev --name init_mysql     # di mesin dev; commit folder prisma/migrations yang baru
npx prisma migrate deploy                    # di server produksi
```

`migrate dev` membutuhkan hak membuat *shadow database*. Bila tidak ada, isi `shadowDatabaseUrl` atau jalankan langkah ini di mesin dev.

**Opsi B: satu database dengan aplikasi utama.** Jangan jalankan `migrate dev` atau `db push` di database yang berisi tabel lain. Buat skrip SQL lalu masukkan ke sistem migrasi aplikasi utama (Laravel migration, Flyway, atau eksekusi manual):

```bash
npx prisma migrate diff --from-empty \
  --to-schema-datamodel prisma/schema.mysql.prisma --script > sapp_init.sql
```

Hasilnya 9 `CREATE TABLE sapp_*` beserta FK internal antartabel `sapp_*`. Tabel milik aplikasi utama tidak disentuh. Tetap salin `schema.mysql.prisma` ke `schema.prisma` agar Prisma Client dibuat untuk MySQL.

### 2.4 Isi data referensi & pulihkan data

```bash
npx prisma generate              # otomatis juga di `npm run build`
npm run db:seed                  # 70 mapel, 12 konsentrasi SMK, 511 baris CP, 66 katalog daftar isi
npm run data:import -- sapp-data.json   # upsert; aman dijalankan ulang
npm run smoke                    # opsional, di staging: uji 3 kasus SD/SMP/SMK + ekspor DOCX
npm run build && npm start
```

### Catatan kolom

| Kolom | Tipe MySQL | Keterangan |
|---|---|---|
| `sapp_perangkat_dokumen.konten` | LONGTEXT | JSON dokumen (dapat > 100 KB) |
| `sapp_perangkat.rancangan` | LONGTEXT | rancangan induk: bab, TP, JP (sumber kebenaran tunggal) |
| `sapp_school_config.logoDataUrl` | MEDIUMTEXT | data URL PNG/JPG ≤ 1,5 MB |
| `sapp_teacher_profile.externalId` | VARCHAR(64) UNIQUE | **id user aplikasi utama** |
| `sapp_perangkat.sekolahRef` | VARCHAR(64) | id sekolah (multi-sekolah); default `"default"` |

## 3. Menyambungkan adapter ke session login

Semua penyesuaian dilakukan di **`src/lib/integration/adapter.ts`**. Tipe kontraknya ada di `src/lib/integration/types.ts` dan tidak perlu diubah.

| Fungsi | Mode lokal sekarang | Yang diganti saat merge |
|---|---|---|
| `getCurrentTeacher(req?)` | profil guru lokal terakhir | user dari session → upsert `sapp_teacher_profile` berdasarkan `externalId` |
| `saveTeacherProfile(data, req?)` | simpan nama/NIP dari form | biasanya cukup kembalikan `getCurrentTeacher()` (data guru dikelola aplikasi utama) |
| `getSchoolConfig(req?)` | tabel `sapp_school_config` | baca tabel sekolah aplikasi utama, petakan ke `SchoolConfigData` |
| `saveSchoolConfig(data)` | simpan dari menu Pengaturan | tolak, atau tulis ke tabel sekolah utama |
| `authorizeRequest(req)` | token `SAPP_API_TOKEN` opsional | validasi session/JWT; tetap izinkan Bearer token untuk server-ke-server |
| `scopeFilter(req?)` | `{}` (semua terlihat) | `{ teacherId }` untuk guru, `{ sekolahRef }` untuk kepala sekolah/admin |
| `canAccessPerangkat(id, req?)` | `true` | cocokkan `teacherId`/`sekolahRef` milik perangkat dengan user |
| `getExternalSyncPayload(id)` | payload `sapp.perangkat.v1` | biasanya tetap |

Titik pemanggilan sudah terpasang:

- `scopeFilter` dipakai oleh API daftar perangkat, halaman Riwayat, "Terakhir dibuat", dan pengisian `sekolahRef` saat membuat perangkat.
- `canAccessPerangkat` dipanggil otomatis oleh `handler()` untuk setiap `/api/v1/perangkat/[id]/*`, serta oleh halaman workspace dan cetak.
- `authorizeRequest` dipanggil oleh semua route `/api/v1`.

### Contoh implementasi (session aplikasi utama, cookie dibagi via domain yang sama)

```ts
// src/lib/integration/adapter.ts
import { headers } from "next/headers";
import { KOP_UKURAN_DEFAULT } from "@/lib/kop";

type SessionUser = { id: string; name: string; nip?: string; email?: string; school_id: string; role: "guru" | "kepsek" | "admin" };

async function sessionUser(): Promise<SessionUser | null> {
  const h = await headers(); // berfungsi di server component & route handler (Next 15)
  // Server-ke-server: aplikasi utama memanggil API dengan Bearer token + header identitas.
  const token = process.env.SAPP_API_TOKEN;
  if (token && h.get("authorization") === `Bearer ${token}` && h.get("x-sapp-user-id")) {
    return { id: h.get("x-sapp-user-id")!, name: h.get("x-sapp-user-name") ?? "", school_id: h.get("x-sapp-school-id") ?? "default", role: "guru" };
  }
  // Browser: teruskan cookie ke endpoint "me" aplikasi utama (atau verifikasi JWT secara lokal).
  const res = await fetch(`${process.env.MAIN_APP_URL}/api/me`, { headers: { cookie: h.get("cookie") ?? "" }, cache: "no-store" });
  return res.ok ? ((await res.json()) as SessionUser) : null;
}

export async function getCurrentTeacher(): Promise<TeacherIdentity> {
  const u = await sessionUser();
  if (!u) throw new Error("Sesi login tidak ditemukan");
  const row = await prisma.teacherProfile.upsert({
    where: { externalId: u.id },
    update: { nama: u.name, nip: u.nip ?? "", email: u.email ?? "" },
    create: { externalId: u.id, nama: u.name, nip: u.nip ?? "", email: u.email ?? "", jenisNomor: "NIP" },
  });
  return { id: row.id, externalId: u.id, nama: row.nama, nip: row.nip, jenisNomor: row.jenisNomor as JenisNomor, email: row.email, source: "session" };
}

export async function authorizeRequest(): Promise<boolean> {
  return (await sessionUser()) !== null;
}

export async function scopeFilter() {
  const u = await sessionUser();
  if (!u) return { teacherId: "__none__" };
  if (u.role === "guru") return { teacherId: (await getCurrentTeacher()).id, sekolahRef: u.school_id };
  return { sekolahRef: u.school_id }; // kepala sekolah/admin: semua perangkat di sekolahnya
}

export async function canAccessPerangkat(id: string): Promise<boolean> {
  const scope = await scopeFilter();
  const p = await prisma.perangkat.findUnique({ where: { id }, select: { teacherId: true, sekolahRef: true } });
  if (!p) return false;
  return (!scope.teacherId || p.teacherId === scope.teacherId) && (!scope.sekolahRef || p.sekolahRef === scope.sekolahRef);
}

export async function getSchoolConfig(): Promise<SchoolConfigData> {
  const u = await sessionUser();
  const s = await mainDb.sekolah.findUnique({ where: { id: u?.school_id } }); // tabel sekolah milik aplikasi utama
  return {
    namaSekolah: s.nama, npsn: s.npsn, jenjangUtama: s.jenjang, alamat: s.alamat, kota: s.kota,
    telepon: s.telepon ?? "", email: s.email ?? "", website: s.website ?? "",
    instansiInduk1: "PEMERINTAH PROVINSI ...", instansiInduk2: "DINAS PENDIDIKAN",
    logoDataUrl: await keDataUrl(s.logo_path), // WAJIB data URL PNG/JPG: dipakai docx & pratinjau
    logoKananUrl: null,
    kepalaSekolah: s.kepala_nama, nipKepala: s.kepala_nip ?? "", kertasDefault: "A4",
    ...KOP_UKURAN_DEFAULT, // ukuran huruf kop (pt): 12 / 16 / 10 / 9; atau ambil dari pengaturan aplikasi utama
  };
}
```

Catatan:

- Fungsi adapter menerima `req?` agar kompatibel, tetapi `headers()` dari `next/headers` membaca header permintaan saat ini, baik di route handler maupun server component.
- **Logo** harus berupa data URL (`data:image/png;base64,...`) karena generator DOCX menanamkannya langsung. Bila aplikasi utama menyimpan path file, baca file tersebut lalu ubah ke base64 di adapter.
- Setelah merge, isian **Nama Guru/NIP** di form otomatis terisi dari `getCurrentTeacher()`. Menu **Pengaturan Sekolah** bisa disembunyikan di `src/components/AppShell.tsx` bila data sekolah dikelola aplikasi utama.

## 4. Cara memasang

**a. Layanan terpisah (disarankan, bahasa aplikasi utama apa pun: Laravel, CodeIgniter, Django, dll.)**

- Subdomain, misalnya `perangkat.sekolah.sch.id`: tidak perlu konfigurasi tambahan. Agar cookie session terbaca, atur domain cookie aplikasi utama ke `.sekolah.sch.id`.
- Sub-path, misalnya `sekolah.sch.id/perangkat-ajar`: atur variabel **saat build**:

  ```bash
  NEXT_PUBLIC_BASE_PATH=/perangkat-ajar npm run build
  ```

  Semua `fetch` dan URL unduhan memakai `withBase()` (`src/lib/base-path.ts`); link dan router Next otomatis mengikuti `basePath`. Contoh Nginx:

  ```nginx
  location /perangkat-ajar/ {
      proxy_pass http://127.0.0.1:3100;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_buffering off;          # progres pembuatan dikirim sebagai stream NDJSON
      proxy_read_timeout 300s;      # pembuatan dengan AI bisa 1–3 menit
      client_max_body_size 4m;      # unggah logo
  }
  ```

- Jalankan dengan PM2/systemd: `npm start`, port 3100, atau atur `PORT`.

**b. Digabung ke monorepo Next.js aplikasi utama.** Salin `src/lib/*`, `src/components/*`, dan `src/app/api/v1/*` serta halaman ke dalam *route group*. Model Prisma (sudah ber-`@@map("sapp_*")`) ditempel ke `schema.prisma` aplikasi utama, lalu impor `globals.css` (token warna `--paper`, `--ink`, `--accent`, dst.).

## 5. REST API `/api/v1`

Semua respons berbentuk `{ ok: true, data }` atau `{ ok: false, error }`. Kode status: 401 bila otorisasi gagal, 404 bila tidak ditemukan atau bukan milik user, 409 bila perangkat belum selesai, 422 bila validasi gagal.

| Metode & path | Keterangan |
|---|---|
| `GET /perangkat?q=&take=&skip=` | daftar perangkat (sesuai `scopeFilter`) |
| `POST /perangkat` | buat perangkat. Body = `PerangkatInput` (lihat bawah). Tambah `?stream=1` atau `Accept: application/x-ndjson` untuk progres langsung |
| `GET /perangkat/{id}` | perangkat lengkap: input, rancangan, 7 dokumen |
| `PATCH /perangkat/{id}` | `{ dokumen: { jenis, konten } }` untuk menyimpan suntingan, atau `{ meta: { judulBuku, namaGuru, nipGuru, status } }` |
| `DELETE /perangkat/{id}` | hapus beserta dokumennya |
| `POST /perangkat/{id}/regenerate` | `{ jenis, babNo? }`: susun ulang satu dokumen atau satu bab |
| `GET /perangkat/{id}/export?jenis=&kertas=A4\|F4` | `jenis` = `atp\|prota\|promes\|modul\|kktp\|lampiran\|asesmen` → .docx; `paket` → satu .docx gabungan; `zip` → ZIP berisi 7 docx + gabungan |
| `GET /perangkat/{id}/sync` | payload JSON `sapp.perangkat.v1` untuk sinkronisasi |
| `GET /referensi?jenjang=&kelas=&mapel=` | daftar mapel, konsentrasi, model pembelajaran, fase, model otomatis |
| `GET /daftar-isi?jenjang=&kelas=&mapel=&semester=&konsentrasi=` | daftar isi tersimpan dari guru lain (penawaran 1-klik) |
| `DELETE /daftar-isi?id=` | hapus satu referensi daftar isi |
| `GET /daftar-isi/otomatis?jenjang=&kelas=&mapel=&semester=` | "Isi Otomatis dari Referensi Buku Umum": katalog bawaan, atau disusun dari CP |
| `GET`, `PUT /sekolah` | identitas sekolah (kop & pengesahan) |
| `GET`, `PUT /guru` | profil guru `{ nama, nip, jenisNomor }` |
| `GET /status` | versi, engine AI aktif, jumlah data |

**`PerangkatInput`:**

```json
{
  "namaGuru": "Siti Rahma, S.Pd.", "nipGuru": "198701012010012001", "jenisNomor": "NIP",
  "jenjang": "SMK", "kelas": 10, "mapel": "Dasar-Dasar Program Keahlian", "konsentrasi": "TJKT",
  "semester": "Ganjil", "tahunPelajaran": "2026/2027",
  "judulBuku": "", "daftarIsi": "Bab 1 ...\n1.1 ...",
  "opsi": { "modelPembelajaran": "pjbl", "jpPerMinggu": 12, "jpPerPertemuan": 4, "modeKktp": "rubrik", "kerangkaProfil": "dpl", "jumlahPg": 20, "jumlahUraian": 5, "catatan": "" }
}
```

Semua field `opsi` bersifat opsional; bila kosong, nilainya diisi otomatis sesuai jenjang dan mapel. `modeKktp`: `rubrik`, `deskripsi`, atau `interval`. `kerangkaProfil`: `p3` (Profil Pelajar Pancasila) atau `dpl` (Dimensi Profil Lulusan). `konsentrasi` menerima kode lama maupun baru (TKJ/TJKT, RPL/PPLG, TKR/TO, dst.). `daftarIsi` boleh kosong, dan AI atau template akan menyusun bab dari CP.

**Stream NDJSON** (satu objek JSON per baris):

```
{"type":"start","id":"…","engine":"template","steps":[…]}
{"type":"step","key":"rencana","status":"running"}
{"type":"log","message":"…"}
{"type":"done","id":"…"}            // atau {"type":"error","message":"…"}
```

Server mengirim `{"type":"log","message":"ping"}` setiap 10 detik agar proxy tidak memutus koneksi.

**Contoh server-ke-server:**

```bash
curl -H "Authorization: Bearer $SAPP_API_TOKEN" https://perangkat.sekolah.sch.id/api/v1/perangkat/ID/sync
curl -H "Authorization: Bearer $SAPP_API_TOKEN" -o paket.zip "https://perangkat.sekolah.sch.id/api/v1/perangkat/ID/export?jenis=zip&kertas=F4"
```

## 6. Payload sinkronisasi `sapp.perangkat.v1`

```jsonc
{
  "schema": "sapp.perangkat.v1",
  "generatedAt": "2026-12-15T12:10:40.272Z",
  "sekolah": { "namaSekolah": "...", "npsn": "...", "kepalaSekolah": "...", "punyaLogo": true },
  "guru": { "id": "...", "externalId": "id-user-aplikasi-utama", "nama": "...", "nip": "..." },
  "perangkat": { "id": "...", "jenjang": "SMP", "kelas": 8, "fase": "D", "mapel": "IPA", "semester": "Ganjil",
                 "tahunPelajaran": "2026/2027", "engine": "...", "status": "selesai", "createdAt": "...", "updatedAt": "..." },
  "ringkasan": { "jumlahBab": 3, "jumlahTP": 6, "totalJP": 95, "tp": [{ "kode": "TP.8.1", "rumusan": "...", "jp": 24 }] },
  "dokumen": { "atp": {…}, "prota": {…}, "promes": {…}, "modul": {…}, "kktp": {…}, "lampiran": {…}, "asesmen": {…} }
}
```

Struktur tiap dokumen mengikuti tipe `Dok*` di `src/lib/types.ts`. Kode TP (`TP.{kelas}.{n}`), nomor bab, dan JP konsisten di semua dokumen sehingga aman dipakai sebagai kunci, misalnya untuk menautkan TP ke jurnal mengajar atau nilai rapor di aplikasi utama.

## 7. Konfigurasi AI (`.env`)

| Variabel | Default | Keterangan |
|---|---|---|
| `AI_PROVIDER` | `auto` | `auto` memakai provider pertama yang key-nya terisi; nilai lain: `openai`, `anthropic`, `gemini`, `template` |
| `OPENAI_BASE_URL` / `OPENAI_API_KEY` / `OPENAI_MODEL` | `https://api.openai.com/v1`, `gpt-4.1-mini` | semua endpoint yang kompatibel dengan OpenAI: OpenRouter, Groq, DeepSeek, Ollama, LM Studio |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | `gemini-2.5-flash` | |
| `AI_TIMEOUT_MS` | `120000` | batas waktu per panggilan |
| `AI_MAX_OUTPUT_TOKENS` | `8000` | |
| `SAPP_API_TOKEN` | kosong | Bearer token untuk klien eksternal |
| `NEXT_PUBLIC_BASE_PATH` | kosong | sub-path pemasangan (diatur saat build) |

Bila panggilan AI gagal (kunci salah, timeout, atau JSON tidak valid setelah 1 kali percobaan ulang), bab tersebut otomatis memakai **generator template**. Penanda ini terlihat di workspace dan bisa diperbaiki dengan tombol "Regenerate bab ini".

## 8. Daftar periksa merge

- [ ] `npm run data:export` di instalasi lokal (bila ada data)
- [ ] `npm run db:mysql-schema`, lalu Opsi A atau B (§2.3)
- [ ] `npm run db:seed` dan `npm run data:import -- sapp-data.json`
- [ ] Implementasikan `adapter.ts` (§3): `getCurrentTeacher`, `getSchoolConfig`, `authorizeRequest`, `scopeFilter`, `canAccessPerangkat`
- [ ] Atur `SAPP_API_TOKEN`, kunci AI, dan `NEXT_PUBLIC_BASE_PATH` (bila sub-path)
- [ ] `npm run typecheck && npm run build`
- [ ] Uji: login sebagai guru A → buat perangkat → login sebagai guru B → perangkat A **tidak** terlihat (404)
