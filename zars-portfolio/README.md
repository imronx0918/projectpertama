# zars.my.id — 3D Tech Portfolio + Admin Panel

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · React Three Fiber/Drei · Prisma (SQLite/MySQL) · JWT HTTP-only cookie.

## Struktur Direktori

```
zars-portfolio/
├── ecosystem.config.js            # PM2 (production)
├── deploy/nginx/zars.my.id.conf   # Nginx reverse proxy + SSL + client_max_body_size
├── prisma/
│   ├── schema.prisma              # User, Profile, Project, Skill, Experience, Message, SchoolTemplate, …
│   ├── seed.ts                    # admin + starter content IT Developer & System Architect
│   └── migrations/
├── public/uploads/{projects,profile}/   # hasil upload (disajikan Nginx)
└── src/
    ├── middleware.ts              # proteksi /admin/* & /api/upload (JWT, Edge)
    ├── app/
    │   ├── page.tsx               # Home: Hero 3D, About bento, Projects, Experience, Contact
    │   ├── projects/[slug]/       # detail proyek
    │   ├── actions/contact.ts     # Server Action form kontak → tabel Message
    │   ├── api/upload/            # POST upload gambar (auth, magic-byte check, 5 MB)
    │   ├── api/media/[...path]/   # fallback penyaji /uploads setelah build
    │   └── admin/
    │       ├── (auth)/login/      # /admin/login
    │       ├── (panel)/           # layout sidebar gelap + area kerja terang
    │       │   ├── page.tsx       # /admin dashboard
    │       │   ├── profile/ projects/ projects/new/ projects/[id]/edit/
    │       │   └── skills/ experiences/ messages/
    │       └── _actions/          # Server Actions CRUD (requireAdmin di tiap action)
    ├── components/
    │   ├── three/Hero3DScene.tsx  # scene R3F: server rack, cyber-core, node network, grid, partikel
    │   ├── three/Hero3DLoader.tsx # next/dynamic { ssr: false }
    │   ├── sections/ ui/ admin/ icons/
    └── lib/                       # prisma, session (jose), auth, data + fallback, validators (zod)
```

## Jalankan Lokal

```bash
cp .env.example .env          # isi AUTH_SECRET (openssl rand -base64 48) & ADMIN_PASSWORD
npm install
npx prisma migrate dev        # membuat prisma/zars.db + menjalankan seed
npm run dev                   # http://localhost:3000  ·  admin: /admin/login
```

Jika database kosong / belum dibuat, halaman publik tetap tampil penuh dengan starter content (`src/lib/fallback.ts`). Konten seed (proyek, riwayat, sertifikasi) adalah contoh — ganti lewat `/admin`.

## Jasa Website Sekolah

- `/layanan/website-sekolah` — katalog: toggle skema bayar (Beli Putus / Langganan Tahunan), kartu template, form pesanan → WhatsApp admin (`Profile.whatsapp`), FAQ & alur pemesanan.
- `/demo/sekolah/[slug]` — demo penuh (`nusantara-akademika`, `cendekia-modern`, `al-mizan-terpadu`) dengan Demo Bar melayang; `noindex`, seluruh data fiktif. Kode di `src/components/school-demos/`.
- `/admin/school-templates` — ubah nama, tagline, harga, badge, fitur, urutan, dan status aktif. Template nonaktif hilang dari katalog dan demonya 404.
- Data: model `SchoolTemplate` (migrasi `20261205073733_website_sekolah`), data awal di `src/lib/school-templates.ts`. Setelah `npx prisma migrate deploy`, jalankan `npm run db:seed` (hanya menambah slug yang belum ada) atau klik **Tambahkan template bawaan** di admin.

## Deploy ke Ubuntu Server (PM2 + Nginx)

```bash
# 1. Prasyarat
sudo apt install -y nginx certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2

# 2. Kode di /var/www/zars.my.id (isi folder zars-portfolio)
sudo mkdir -p /var/www/zars.my.id && sudo chown $USER:$USER /var/www/zars.my.id
# git clone / rsync isi zars-portfolio ke /var/www/zars.my.id
cd /var/www/zars.my.id
cp .env.example .env && nano .env      # AUTH_SECRET, ADMIN_*, AUTH_COOKIE_SECURE="true"

# 3. Build
npm ci
npx prisma migrate deploy
npm run db:seed
npm run build

# 4. PM2
pm2 start ecosystem.config.js
pm2 save && pm2 startup systemd        # jalankan perintah yang dicetak

# 5. SSL + Nginx
sudo certbot certonly --nginx -d zars.my.id -d www.zars.my.id
sudo cp deploy/nginx/zars.my.id.conf /etc/nginx/sites-available/zars.my.id
sudo ln -s /etc/nginx/sites-available/zars.my.id /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Update: `git pull && npm ci && npx prisma migrate deploy && npm run build && pm2 reload zars-portfolio`

Backup yang perlu disimpan: `prisma/zars.db` (SQLite) dan `public/uploads/`.

### Pindah ke MySQL/MariaDB

1. `prisma/schema.prisma` → `provider = "mysql"`, tambahkan `@db.Text` pada field panjang (`description`, `bio`, `body`).
2. `DATABASE_URL="mysql://user:pass@127.0.0.1:3306/zars_portfolio"`
3. Hapus `prisma/migrations`, lalu `npx prisma migrate dev --name init` dan `npm run db:seed`.
4. Opsional: PM2 `exec_mode: "cluster"`, `instances: "max"`.

## Catatan Keamanan

- Sesi admin: JWT HS256 (jose) di cookie `httpOnly`, `sameSite=lax`, `secure` di produksi; diverifikasi di middleware **dan** di setiap Server Action/API.
- Login: bcrypt, rate-limit 8 percobaan gagal / 15 menit per IP. Form kontak: honeypot + 5 pesan / 10 menit per IP.
- Upload: hanya admin, tipe dicek dari magic bytes (JPG/PNG/WEBP/GIF; SVG ditolak), nama file acak, maks 5 MB.
