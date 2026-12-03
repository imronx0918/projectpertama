// Kamus teks UI publik (ID bawaan, EN). Dipakai server & client — jangan impor modul server di sini.
export type Lang = "id" | "en";
export const LANGS: Lang[] = ["id", "en"];
export const LANG_COOKIE = "lang";

const id = {
  nav: { home: "Beranda", about: "Tentang", skills: "Keahlian", portfolio: "Portofolio", shop: "Toko", contact: "Kontak", hire: "Hubungi Saya", cart: "Keranjang", menu: "Menu", lang: "Bahasa" },
  hero: { hello: "Halo, saya", viewWork: "Lihat Portofolio", visitShop: "Kunjungi Toko", available: "Menerima Proyek", busy: "Sedang Penuh", scroll: "Gulir ke bawah" },
  about: { title: "Tentang Saya", kicker: "Siapa saya", years: "Tahun pengalaman", projects: "Proyek selesai", fields: "Bidang keahlian", location: "Lokasi", heading: "Satu kreator, banyak keahlian." },
  skills: { title: "Keahlian", kicker: "Yang saya kuasai", heading: "Kode, desain, video, dan dokumen — dikerjakan rapi.", empty: "Segera hadir" },
  portfolio: { title: "Portofolio", kicker: "Karya pilihan", all: "Semua", empty: "Belum ada karya di kategori ini.", detail: "Lihat detail", tools: "Alat & teknologi", demo: "Lihat langsung", repo: "Kode sumber", back: "Kembali ke portofolio", gallery: "Galeri", video: "Video", heading: "Karya yang sudah saya kerjakan.", subtitle: "Website, desain grafis, video, dan dokumen kerja untuk klien dan proyek pribadi.", featured: "Unggulan" },
  experience: { title: "Pengalaman", kicker: "Perjalanan", WORK: "Karier", EDUCATION: "Pendidikan", CERTIFICATION: "Sertifikasi", present: "Sekarang", issued: "Terbit", heading: "Karier, pendidikan & sertifikasi." },
  shopTeaser: { title: "Produk & Jasa", kicker: "Toko kreatif", subtitle: "Aset digital siap pakai dan jasa kreatif dengan harga jelas.", cta: "Lihat semua produk", from: "Mulai" },
  shop: { title: "Toko", subtitle: "Produk digital langsung unduh setelah bayar, dan jasa kreatif berpaket.", all: "Semua", digital: "Produk Digital", service: "Jasa", addToCart: "Tambah ke keranjang", inCart: "Sudah di keranjang", buyNow: "Beli sekarang", delivery: "Estimasi pengerjaan", days: "hari", instant: "Unduh instan setelah bayar", empty: "Belum ada produk.", consult: "Butuh di luar paket? Konsultasi via WhatsApp", back: "Kembali ke toko", includes: "Detail", brief: "Setelah bayar, Anda mengisi brief", notFound: "Produk tidak ditemukan." },
  cart: { title: "Keranjang", empty: "Keranjang masih kosong.", browse: "Lihat produk", remove: "Hapus", total: "Total", checkout: "Lanjut ke pembayaran", name: "Nama lengkap", email: "Email", whatsapp: "No. WhatsApp", emailHint: "Bukti bayar dikirim Midtrans ke email ini.", pay: "Bayar sekarang", processing: "Memproses…", removed: "Beberapa produk sudah tidak tersedia dan dihapus dari keranjang.", secure: "Pembayaran aman diproses oleh Midtrans (QRIS, VA bank, e-wallet, kartu).", tooMany: "Terlalu banyak percobaan. Coba lagi dalam {m} menit.", unavailable: "Pembayaran belum tersedia. Silakan hubungi kami via WhatsApp.", invalid: "Periksa kembali data pembeli.", nameMin: "Nama minimal 2 karakter", emailInvalid: "Masukkan email yang valid", waInvalid: "Nomor WhatsApp tidak valid", buyer: "Data pembeli", items: "item", agree: "Dengan membayar, Anda menyetujui bahwa produk digital tidak dapat dikembalikan setelah diunduh." },
  order: { title: "Pesanan", code: "Kode pesanan", saveLink: "Simpan link halaman ini — dipakai untuk mengunduh produk dan mengirim brief.", PENDING: "Menunggu pembayaran", PAID: "Lunas", EXPIRED: "Kedaluwarsa", FAILED: "Gagal", continuePay: "Lanjutkan pembayaran", refresh: "Cek status", download: "Unduh", downloadsLeft: "sisa unduhan", briefTitle: "Kirim brief", briefHint: "Jelaskan kebutuhan Anda selengkapnya.", briefFiles: "Lampiran (opsional, maks 3 berkas JPG/PNG/WEBP/PDF, 10 MB)", sendBrief: "Kirim brief", briefSent: "Brief terkirim", WAITING_BRIEF: "Menunggu brief", IN_PROGRESS: "Sedang dikerjakan", DONE: "Selesai", note: "Catatan", help: "Butuh bantuan? WhatsApp", notFound: "Pesanan tidak ditemukan atau link tidak valid." },
  contact: { title: "Kontak", kicker: "Mari bekerja sama", subtitle: "Punya proyek desain, video, website, atau butuh bantuan Office? Kirim pesan.", name: "Nama", email: "Email", subject: "Subjek (opsional)", message: "Pesan", send: "Kirim pesan", sending: "Mengirim…", sent: "Pesan terkirim. Terima kasih!", heading: "Punya ide? Mari wujudkan.", location: "Lokasi", response: "Waktu respons", responseValue: "Biasanya kurang dari 24 jam", namePh: "Nama Anda", emailPh: "anda@email.com", subjectPh: "Desain logo, video, website, …", messagePh: "Ceritakan kebutuhan, tenggat, dan tujuan Anda…", privacy: "Data Anda tersimpan aman dan tidak dibagikan.", fix: "Periksa kembali kolom yang ditandai.", tooMany: "Terlalu banyak pesan. Coba lagi dalam {m} menit.", busy: "Server sedang sibuk. Coba lagi atau kirim email langsung.", nameMin: "Nama minimal 2 karakter", emailInvalid: "Masukkan email yang valid", bodyMin: "Pesan minimal 10 karakter" },
  footer: { rights: "Hak cipta dilindungi.", built: "Dibuat dengan sepenuh hati." },
  common: { lang: "Bahasa", close: "Tutup", loading: "Memuat…", error: "Terjadi kesalahan. Coba lagi." },
};

type Dict = typeof id;

const en: Dict = {
  nav: { home: "Home", about: "About", skills: "Skills", portfolio: "Portfolio", shop: "Shop", contact: "Contact", hire: "Get in Touch", cart: "Cart", menu: "Menu", lang: "Language" },
  hero: { hello: "Hi, I'm", viewWork: "View Portfolio", visitShop: "Visit Shop", available: "Available for Projects", busy: "Fully Booked", scroll: "Scroll down" },
  about: { title: "About Me", kicker: "Who I am", years: "Years of experience", projects: "Projects completed", fields: "Fields of expertise", location: "Location", heading: "One creator, many crafts." },
  skills: { title: "Skills", kicker: "What I do", heading: "Code, design, video, and documents — done right.", empty: "Coming soon" },
  portfolio: { title: "Portfolio", kicker: "Selected work", all: "All", empty: "No work in this category yet.", detail: "View details", tools: "Tools & technology", demo: "Live preview", repo: "Source code", back: "Back to portfolio", gallery: "Gallery", video: "Video", heading: "Work I have delivered.", subtitle: "Websites, graphic design, video, and business documents for clients and personal projects.", featured: "Featured" },
  experience: { title: "Experience", kicker: "Journey", WORK: "Career", EDUCATION: "Education", CERTIFICATION: "Certification", present: "Present", issued: "Issued", heading: "Career, education & certifications." },
  shopTeaser: { title: "Products & Services", kicker: "Creative shop", subtitle: "Ready-to-use digital assets and creative services with clear pricing.", cta: "See all products", from: "From" },
  shop: { title: "Shop", subtitle: "Digital products download instantly after payment, plus packaged creative services.", all: "All", digital: "Digital Products", service: "Services", addToCart: "Add to cart", inCart: "In cart", buyNow: "Buy now", delivery: "Estimated delivery", days: "days", instant: "Instant download after payment", empty: "No products yet.", consult: "Need something custom? Chat on WhatsApp", back: "Back to shop", includes: "Details", brief: "After payment, you fill in a brief", notFound: "Product not found." },
  cart: { title: "Cart", empty: "Your cart is empty.", browse: "Browse products", remove: "Remove", total: "Total", checkout: "Proceed to payment", name: "Full name", email: "Email", whatsapp: "WhatsApp number", emailHint: "Midtrans sends the payment receipt to this email.", pay: "Pay now", processing: "Processing…", removed: "Some products are no longer available and were removed from your cart.", secure: "Payments are securely processed by Midtrans (QRIS, bank VA, e-wallet, card).", tooMany: "Too many attempts. Please try again in {m} min.", unavailable: "Payment is not available yet. Please contact us on WhatsApp.", invalid: "Please check the buyer details.", nameMin: "Name must be at least 2 characters", emailInvalid: "Please enter a valid email", waInvalid: "Invalid WhatsApp number", buyer: "Buyer details", items: "items", agree: "By paying, you agree that digital products are non-refundable once downloaded." },
  order: { title: "Order", code: "Order code", saveLink: "Save this page link — you need it to download products and send briefs.", PENDING: "Awaiting payment", PAID: "Paid", EXPIRED: "Expired", FAILED: "Failed", continuePay: "Continue payment", refresh: "Check status", download: "Download", downloadsLeft: "downloads left", briefTitle: "Send brief", briefHint: "Describe what you need in detail.", briefFiles: "Attachments (optional, max 3 JPG/PNG/WEBP/PDF files, 10 MB)", sendBrief: "Send brief", briefSent: "Brief sent", WAITING_BRIEF: "Waiting for brief", IN_PROGRESS: "In progress", DONE: "Done", note: "Note", help: "Need help? WhatsApp", notFound: "Order not found or the link is invalid." },
  contact: { title: "Contact", kicker: "Let's work together", subtitle: "Have a design, video, or website project, or need help with Office? Send a message.", name: "Name", email: "Email", subject: "Subject (optional)", message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent. Thank you!", heading: "Have an idea? Let's make it real.", location: "Location", response: "Response time", responseValue: "Usually within 24 hours", namePh: "Your name", emailPh: "you@email.com", subjectPh: "Logo design, video, website, …", messagePh: "Tell me about your needs, deadline, and goals…", privacy: "Your data is stored securely and never shared.", fix: "Please fix the highlighted fields.", tooMany: "Too many messages. Please try again in {m} min.", busy: "Server is busy. Please try again or email me directly.", nameMin: "Name must be at least 2 characters", emailInvalid: "Please enter a valid email", bodyMin: "Message must be at least 10 characters" },
  footer: { rights: "All rights reserved.", built: "Crafted with care." },
  common: { lang: "Language", close: "Close", loading: "Loading…", error: "Something went wrong. Please try again." },
};

export const dict: Record<Lang, Dict> = { id, en };
export type { Dict };

export const isLang = (v: unknown): v is Lang => v === "id" || v === "en";

/** Ambil `field` dalam bahasa aktif: versi `fieldEn` bila lang=en dan terisi, selain itu versi ID. */
export function pick<T extends object>(obj: T, field: keyof T & string, lang: Lang): string {
  const base = obj[field];
  if (lang === "en") {
    const en = (obj as Record<string, unknown>)[field + "En"];
    if (typeof en === "string" && en.trim()) return en;
  }
  return typeof base === "string" ? base : "";
}

const rupiah = new Intl.NumberFormat("id-ID");
export const formatRupiah = (n: number) => "Rp" + rupiah.format(n);
