/**
 * Konten baru profil & proyek (2026-12). Aman dijalankan berulang.
 * Menghapus proyek & pengalaman contoh bawaan, menulis profil dwibahasa, dan 3 proyek nyata.
 * Jalankan: npx tsx --env-file=.env prisma/konten-2026-12.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CONTOH_PROYEK = ["nodewatch-fleet-monitoring", "kasircloud-pos-saas", "agrosense-iot-greenhouse", "homelab-as-code", "fieldops-inspection-app", "obsidian-ui-design-system"];
const CONTOH_ORGANISASI = ["Freelance · zars.my.id", "Logistics SaaS Startup", "Campus IT Center", "State University · Indonesia", "The Linux Foundation", "Amazon Web Services"];

const KATEGORI = [
  { slug: "web", name: "Web & Aplikasi", nameEn: "Web & Apps", sortOrder: 0 },
  { slug: "design", name: "Desain Grafis", nameEn: "Graphic Design", sortOrder: 1 },
  { slug: "video", name: "Editing Video", nameEn: "Video Editing", sortOrder: 2 },
  { slug: "office", name: "Office & Dokumen", nameEn: "Office & Documents", sortOrder: 3 },
];

const PROYEK = [
  {
    slug: "zars-my-id",
    title: "zars.my.id — Portofolio & Toko Kreatif",
    titleEn: "zars.my.id — Portfolio & Creative Shop",
    summary: "Situs pribadi dwibahasa dengan adegan 3D, portofolio lintas bidang, dan toko produk digital serta jasa yang terhubung ke Midtrans.",
    summaryEn: "A bilingual personal site with a 3D hero, a cross-discipline portfolio, and a shop for digital products and services powered by Midtrans.",
    description:
      "Situs ini saya rancang dan bangun sendiri, dari desain hingga server. Pengunjung bisa melihat karya saya di bidang web, desain grafis, video, dan Office dalam bahasa Indonesia maupun Inggris.\n\nDi bagian toko, pembeli memasukkan produk ke keranjang lalu membayar lewat Midtrans (QRIS, e-wallet, atau transfer bank). Produk digital bisa langsung diunduh setelah pembayaran, sedangkan pembeli jasa mengisi brief beserta lampirannya dari halaman pesanan.\n\nSemua konten, produk, dan pesanan dikelola dari panel admin. Situs berjalan di server Linux milik sendiri di belakang Cloudflare.",
    descriptionEn:
      "I designed and built this site myself, from the visual design to the server. Visitors can browse my work in web development, graphic design, video, and Office in either Indonesian or English.\n\nIn the shop, buyers add items to a cart and pay through Midtrans (QRIS, e-wallets, or bank transfer). Digital products can be downloaded right after payment, while service buyers submit a brief with attachments from their order page.\n\nAll content, products, and orders are managed from an admin panel. The site runs on my own Linux server behind Cloudflare.",
    techStack: "Next.js,React Three Fiber,Tailwind CSS,Prisma,Midtrans,Cloudflare",
    demoUrl: "https://zars.my.id",
    featured: true,
    sortOrder: 0,
  },
  {
    slug: "siappmim-sistem-pesantren",
    title: "SIAPPMiM — Sistem Informasi Sekolah & Pesantren",
    titleEn: "SIAPPMiM — School & Boarding School Information System",
    summary: "Sistem terpadu untuk sekolah dan pondok pesantren: jadwal pelajaran, portal guru, presensi, dan rekap kehadiran yang bisa diunduh ke Excel.",
    summaryEn: "An integrated system for a school and Islamic boarding school: class schedules, a teacher portal, attendance, and attendance reports exported to Excel.",
    description:
      "SIAPPMiM adalah sistem informasi yang saya kembangkan untuk sebuah pondok pesantren yang menaungi sekolah formal dan madrasah diniyah. Tujuannya menyatukan pekerjaan administrasi yang sebelumnya tersebar di kertas dan berkas terpisah.\n\nFitur yang sudah berjalan antara lain penyusunan jadwal pelajaran dengan pemeriksaan bentrok guru, portal guru yang bisa dipasang di ponsel (PWA), tombol hadir guru, serta rekap kehadiran harian dan bulanan yang bisa diunduh sebagai berkas Excel.\n\nAkses diatur berdasarkan peran, misalnya admin sekolah, admin pesantren, kepala sekolah, dan guru piket. Setiap perubahan penting tercatat di log audit.",
    descriptionEn:
      "SIAPPMiM is an information system I built for an Islamic boarding school that runs both a formal school and an evening religious school. Its goal is to bring together administrative work that used to be scattered across paper and separate files.\n\nFeatures already in use include class scheduling with teacher-conflict checks, a teacher portal that installs on phones (PWA), a one-tap teacher check-in, and daily and monthly attendance reports that download as Excel files.\n\nAccess is role-based, for example school admin, boarding admin, principal, and duty teacher, and every important change is recorded in an audit log.",
    techStack: "Laravel,React,PWA,MariaDB,Ubuntu Server",
    demoUrl: null,
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "undangan-digital-imron-azizah",
    title: "Undangan Pernikahan Digital Imron & Azizah",
    titleEn: "Imron & Azizah Digital Wedding Invitation",
    summary: "Undangan pernikahan berbasis web dengan nama tamu di setiap tautan, animasi pembuka, amplop digital, dan alamat kirim kado.",
    summaryEn: "A web-based wedding invitation with a personalised guest name in every link, an opening animation, a digital gift envelope, and a gift delivery address.",
    description:
      "Undangan digital ini saya desain dan kerjakan dari awal. Setiap tamu menerima tautan khusus sehingga namanya langsung tampil di sampul undangan. Undangan dibuka dengan satu tombol yang langsung terlihat tanpa perlu menggulir layar.\n\nIsinya meliputi detail acara, galeri foto, kartu rekening bergaya kartu ATM untuk amplop digital, dan alamat pengiriman kado. Pemilik acara mengelola daftar tamu dari panel admin sederhana.\n\nUndangan ini tampil rapi di ponsel dan dipasang di subdomain sendiri melalui Cloudflare.",
    descriptionEn:
      "I designed and built this digital invitation from scratch. Each guest receives a personal link, so their name appears on the cover straight away, and the invitation opens with a single button that is visible without scrolling.\n\nIt includes the event details, a photo gallery, ATM-card-style bank cards for digital gifts, and a gift delivery address. The hosts manage the guest list from a simple admin panel.\n\nThe invitation is mobile-first and served on its own subdomain through Cloudflare.",
    techStack: "PHP,JavaScript,CSS Animation,UI Design,Cloudflare",
    demoUrl: "https://imron-azizah.zars.my.id",
    featured: true,
    sortOrder: 2,
  },
];

const PROFIL = {
  role: "Developer & Kreator Digital",
  roleEn: "Developer & Digital Creator",
  roles: "Web Developer,Desainer Grafis,Video Editor,Spesialis Office",
  rolesEn: "Web Developer,Graphic Designer,Video Editor,Office Specialist",
  headline: "Dari kode sampai konten, semua kebutuhan digital Anda dalam satu tempat.",
  headlineEn: "From code to content, all your digital needs in one place.",
  tagline: "Saya membangun website dan sistem informasi, membuat desain grafis, mengedit video, dan menyusun dokumen Office yang rapi dan siap pakai.",
  taglineEn: "I build websites and information systems, create graphic designs, edit videos, and prepare clean, ready-to-use Office documents.",
  bio: "Saya Zars, kreator digital dari Indonesia yang bekerja di dua dunia: teknologi dan kreatif. Di sisi teknologi, saya membangun website dan sistem informasi untuk sekolah dan pesantren, sekaligus mengelola server Linux sendiri. Di sisi kreatif, saya mengerjakan desain grafis untuk media sosial dan usaha, mengedit video, serta menyusun dokumen dan template Office.\n\nBagi saya, hasil yang baik tidak cukup hanya enak dilihat. Hasil itu juga harus benar-benar memudahkan pekerjaan orang yang memakainya.",
  bioEn: "I'm Zars, a digital creator from Indonesia working across two worlds: technology and creative. On the tech side, I build websites and information systems for schools and boarding schools, and I run my own Linux servers. On the creative side, I design graphics for social media and businesses, edit videos, and prepare Office documents and templates.\n\nTo me, good work doesn't just look nice. It should genuinely make the job easier for the people who use it.",
  statusText: "Menerima Proyek Baru",
  statusTextEn: "Open for New Projects",
  location: "Indonesia",
};

async function main() {
  const catId: Record<string, string> = {};
  for (const k of KATEGORI) {
    const c = await prisma.category.upsert({ where: { kind_slug: { kind: "PROJECT", slug: k.slug } }, update: { name: k.name, nameEn: k.nameEn, sortOrder: k.sortOrder }, create: { kind: "PROJECT", ...k } });
    catId[k.slug] = c.id;
  }
  const delP = await prisma.project.deleteMany({ where: { slug: { in: CONTOH_PROYEK } } });
  const delE = await prisma.experience.deleteMany({ where: { organization: { in: CONTOH_ORGANISASI } } });
  for (const { slug, ...p } of PROYEK) {
    const data = { ...p, categoryId: catId.web };
    await prisma.project.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  }
  // Kategori proyek lama yang kini kosong dibuang.
  const delC = await prisma.category.deleteMany({ where: { kind: "PROJECT", slug: { notIn: KATEGORI.map((k) => k.slug) }, projects: { none: {} } } });
  await prisma.profile.update({ where: { id: 1 }, data: PROFIL });
  console.log(`proyek contoh dihapus ${delP.count}, pengalaman contoh dihapus ${delE.count}, kategori kosong dihapus ${delC.count}, proyek ditulis ${PROYEK.length}`);
}

main().finally(() => prisma.$disconnect());
