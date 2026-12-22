// Kamus teks UI publik (ID bawaan, EN). Dipakai server & client — jangan impor modul server di sini.
export type Lang = "id" | "en";
export const LANGS: Lang[] = ["id", "en"];
export const LANG_COOKIE = "lang";

const id = {
  nav: { home: "Beranda", services: "Layanan", about: "Tentang", skills: "Keahlian", portfolio: "Portofolio", shop: "Toko", contact: "Kontak", hire: "Hubungi Saya", cart: "Keranjang", menu: "Menu", lang: "Bahasa", login: "Masuk", account: "Akun saya" },
  hero: { hello: "Halo, saya", viewWork: "Lihat Portofolio", viewServices: "Lihat Layanan", consult: "Konsultasi via WhatsApp", available: "Menerima Proyek", busy: "Sedang Penuh", scroll: "Gulir ke bawah" },
  about: { title: "Tentang Saya", kicker: "Siapa saya", years: "Tahun pengalaman", projects: "Proyek selesai", fields: "Bidang keahlian", location: "Lokasi", heading: "Senang membantu lewat kode dan karya.", more: "Keahlian & pengalaman" },
  skills: { title: "Keahlian", kicker: "Yang saya kuasai", heading: "Kode, desain, video, dan dokumen — dikerjakan rapi.", empty: "Segera hadir" },
  portfolio: { title: "Portofolio", kicker: "Karya pilihan", all: "Semua", empty: "Belum ada karya di kategori ini.", detail: "Lihat detail", tools: "Alat & teknologi", demo: "Lihat langsung", repo: "Kode sumber", back: "Kembali ke portofolio", gallery: "Galeri", video: "Video", heading: "Karya yang sudah saya kerjakan.", subtitle: "Website, desain grafis, video, dan dokumen kerja untuk klien dan proyek pribadi.", featured: "Unggulan" },
  experience: { title: "Pengalaman", kicker: "Perjalanan", WORK: "Karier", EDUCATION: "Pendidikan", CERTIFICATION: "Sertifikasi", present: "Sekarang", issued: "Terbit", heading: "Karier, pendidikan & sertifikasi." },
  shopTeaser: { title: "Produk & Jasa", kicker: "Toko kreatif", subtitle: "Aset digital siap pakai dan jasa kreatif dengan harga jelas.", cta: "Lihat semua produk", from: "Mulai" },
  shop: { title: "Toko", subtitle: "Undangan digital, website, dan jasa kreatif dengan paket dan harga yang jelas. Lihat demonya dulu, pesan setelah cocok.", all: "Semua", digital: "Produk Digital", service: "Jasa", addToCart: "Tambah ke keranjang", inCart: "Sudah di keranjang", buyNow: "Beli sekarang", delivery: "Estimasi pengerjaan", days: "hari", instant: "Unduh instan setelah bayar", empty: "Belum ada produk.", consult: "Butuh di luar paket? Konsultasi via WhatsApp", back: "Kembali ke toko", includes: "Detail", brief: "Setelah bayar, Anda mengisi brief", notFound: "Produk tidak ditemukan.", variantTemplate: "Template", variantCustom: "Custom", variantHint: "Template: desain siap pakai, lebih hemat. Custom: desain dibuat khusus untuk Anda.", from: "Mulai", viewDemo: "Lihat demo", invitation: "Undangan", selfServe: "Isi sendiri atau terima beres", tryFree: "Coba isi gratis", invitationHint: "Isi nama, tanggal, dan foto dulu tanpa bayar. Bayar setelah cocok, lalu undangan tayang penuh.", chooseAddress: "Pilih alamat undangan", addressHint: "Huruf kecil, angka, tanda hubung. Contoh: budi-ani", addressFree: "Alamat tersedia", creating: "Membuat…", packagesTitle: "Pilih paket", packagesHint: "Semua paket bisa dicoba gratis dulu: pilih alamat, isi nama & tanggal, lalu bayar setelah cocok.", popular: "Paling diminati", choosePackage: "Pilih paket ini", chosen: "Paket dipilih", addonsTitle: "Layanan tambahan", addonsHint: "Opsional — dicentang saat membayar, total dihitung otomatis.", activeForever: "masa aktif selamanya", categories: { undangan: "Undangan Digital", website: "Website", office: "Pengetikan & Office", desain: "Desain Grafis", editing: "Template Editing", digital: "Produk Digital", lainnya: "Lainnya" }, seeAll: "Lihat semua", customCta: "Pesan Custom", customBannerTitle: "Butuh yang dibuat khusus?", customBannerText: "Undangan, website, desain, atau pengetikan dokumen sesuai keinginan Anda. Harga menyesuaikan tingkat kerumitan dan anggaran.", customFromProduct: "Butuh versi custom? Minta penawaran", reviews: "Ulasan pembeli", reviewsCount: "ulasan", noReviews: "Belum ada ulasan." },
  cart: { title: "Keranjang", empty: "Keranjang masih kosong.", browse: "Lihat produk", remove: "Hapus", total: "Total", checkout: "Lanjut ke pembayaran", name: "Nama lengkap", email: "Email", whatsapp: "No. WhatsApp", emailHint: "Dipakai untuk konfirmasi pesanan.", pay: "Bayar sekarang", processing: "Memproses…", removed: "Beberapa produk sudah tidak tersedia dan dihapus dari keranjang.", secure: "Pembayaran aman diproses oleh penyedia pembayaran resmi (QRIS, VA bank, dan lainnya).", tooMany: "Terlalu banyak percobaan. Coba lagi dalam {m} menit.", unavailable: "Pembayaran belum tersedia. Silakan hubungi kami via WhatsApp.", invalid: "Periksa kembali data pembeli.", nameMin: "Nama minimal 2 karakter", emailInvalid: "Masukkan email yang valid", waInvalid: "Nomor WhatsApp tidak valid", buyer: "Data pembeli", items: "item", agree: "Dengan membayar, Anda menyetujui bahwa produk digital tidak dapat dikembalikan setelah diunduh, serta", terms: "Syarat & Ketentuan.", manualSecure: "Pembayaran via transfer bank. Instruksi transfer muncul setelah pesanan dibuat.", placeOrder: "Buat pesanan" },
  account: { title: "Akun saya", loginTitle: "Masuk ke akun Anda", loginHint: "Masuk dengan Google agar semua pesanan & undangan Anda tersimpan di satu tempat — tanpa perlu menyimpan link pesanan. Pesanan dengan email yang sama otomatis muncul.", google: "Masuk dengan Google", notReady: "Login akun belum tersedia. Buka pesanan Anda lewat link yang dikirim saat memesan.", failed: "Gagal masuk dengan Google. Silakan coba lagi.", canceled: "Masuk dibatalkan.", orders: "Pesanan saya", viewAll: "Lihat semua pesanan", whereTitle: "Setelah masuk:", where: ["Klik foto profil Anda di pojok kanan atas untuk melihat pesanan terbaru.", "Lihat status pembayaran: Menunggu pembayaran, Lunas, atau Kedaluwarsa.", "Buka pesanan untuk mengunduh produk, mengirim brief, membuka editor undangan, atau memberi ulasan.", "Semua pesanan ada di menu Lihat semua pesanan (halaman Akun saya)."], noOrders: "Belum ada pesanan di akun ini. Pesanan yang dibuat dengan email {email} akan muncul otomatis.", open: "Buka pesanan", logout: "Keluar", delete: "Hapus akun", deleteConfirm: "Hapus akun? Pesanan Anda tetap ada dan bisa dibuka lewat link pesanan, tetapi tidak lagi tersimpan di akun.", saveToAccount: "Simpan pesanan ini ke akun saya", saved: "Pesanan ini tersimpan di akun Anda.", loginToSave: "Masuk dengan Google untuk menyimpan pesanan ini ke akun Anda", savedToast: "Pesanan disimpan ke akun Anda.", otherAccount: "Pesanan ini tersimpan di akun lain." },
  order: { title: "Pesanan", code: "Kode pesanan", saveLink: "Simpan link halaman ini — dipakai untuk mengunduh produk dan mengirim brief.", PENDING: "Menunggu pembayaran", PAID: "Lunas", EXPIRED: "Kedaluwarsa", FAILED: "Gagal", continuePay: "Lanjutkan pembayaran", refresh: "Cek status", download: "Unduh", downloadsLeft: "sisa unduhan", briefTitle: "Kirim brief", briefHint: "Jelaskan kebutuhan Anda selengkapnya.", briefFiles: "Lampiran (opsional, maks 3 berkas JPG/PNG/WEBP/PDF, 10 MB)", sendBrief: "Kirim brief", briefSent: "Brief terkirim", WAITING_BRIEF: "Menunggu brief", IN_PROGRESS: "Sedang dikerjakan", DONE: "Selesai", note: "Catatan", help: "Butuh bantuan? WhatsApp", notFound: "Pesanan tidak ditemukan atau link tidak valid.", briefShort: "Brief minimal 10 karakter.", briefFilesBad: "Lampiran harus JPG, PNG, WEBP, atau PDF, maks 3 berkas @10 MB.", briefDone: "Brief sudah dikirim.", payFirst: "Selesaikan pembayaran dulu untuk mengunduh atau mengirim brief.", limitReached: "Batas unduhan tercapai. Hubungi kami via WhatsApp.", items: "Rincian", total: "Total", paidAt: "Dibayar", buyer: "Pembeli", tooMany: "Terlalu banyak percobaan. Coba lagi nanti.", backShop: "Kembali ke toko", manualTitle: "Cara membayar", manualHint: "Transfer tepat sebesar {total}, lalu konfirmasi lewat WhatsApp dengan menyebut kode pesanan. Status berubah menjadi Lunas setelah kami cek.", confirmWa: "Konfirmasi pembayaran via WhatsApp", noPaymentInfo: "Hubungi kami via WhatsApp untuk mendapatkan nomor rekening.", openEditor: "Buka editor undangan", editorHint: "Tombol ini membuat tautan edit baru; tautan edit lama tidak berlaku lagi.", reviewTitle: "Beri ulasan", reviewStars: "Penilaian Anda", reviewPickStars: "Pilih jumlah bintang dulu.", reviewName: "Nama yang ditampilkan", reviewComment: "Ceritakan pengalaman Anda (opsional)", reviewSend: "Kirim ulasan", reviewThanks: "Terima kasih! Ulasan Anda tampil setelah kami periksa.", reviewExists: "Item ini sudah Anda ulas.", reviewInvalid: "Periksa bintang, nama (min. 2 huruf), dan ulasan (maks. 1000 karakter).", reviewPending: "Ulasan Anda sedang diperiksa.", reviewApproved: "Ulasan Anda sudah tampil. Terima kasih!", reviewRejected: "Ulasan Anda tidak ditampilkan." },
  contact: { title: "Kontak", kicker: "Mari bekerja sama", subtitle: "Punya proyek website, undangan, desain, atau butuh jasa pengetikan? Kirim pesan.", name: "Nama", email: "Email", subject: "Subjek (opsional)", message: "Pesan", send: "Kirim pesan", sending: "Mengirim…", sent: "Pesan terkirim. Terima kasih!", heading: "Punya ide? Mari wujudkan.", location: "Lokasi", response: "Waktu respons", responseValue: "Biasanya kurang dari 24 jam", namePh: "Nama Anda", emailPh: "anda@email.com", subjectPh: "Website, undangan, desain logo, pengetikan, …", messagePh: "Ceritakan kebutuhan, tenggat, dan tujuan Anda…", privacy: "Data Anda tersimpan aman dan tidak dibagikan.", fix: "Periksa kembali kolom yang ditandai.", tooMany: "Terlalu banyak pesan. Coba lagi dalam {m} menit.", busy: "Server sedang sibuk. Coba lagi atau kirim email langsung.", nameMin: "Nama minimal 2 karakter", waInvalid: "Nomor WhatsApp tidak valid", emailInvalid: "Masukkan email yang valid", bodyMin: "Pesan minimal 10 karakter" },
  custom: {
    title: "Pesan Custom",
    subtitle: "Ceritakan yang Anda butuhkan. Harga custom tidak dipatok: disesuaikan dengan tingkat kerumitan, waktu, dan anggaran Anda.",
    steps: [
      { title: "Ceritakan kebutuhan", desc: "Isi form di bawah: jenis pekerjaan, gambaran hasil, dan tenggat." },
      { title: "Terima penawaran", desc: "Saya balas lewat WhatsApp atau email dengan rincian pekerjaan dan harga." },
      { title: "Mulai dikerjakan", desc: "Setelah sepakat dan uang muka masuk, pekerjaan dimulai sesuai jadwal." },
    ],
    kind: "Jenis pekerjaan",
    name: "Nama",
    email: "Email",
    whatsapp: "WhatsApp (opsional)",
    budget: "Perkiraan anggaran (opsional)",
    budgets: ["< Rp250 rb", "Rp250 rb – Rp1 jt", "Rp1 jt – Rp3 jt", "> Rp3 jt", "Belum tahu"],
    deadline: "Tenggat (opsional)",
    deadlinePh: "mis. akhir Januari",
    detail: "Gambaran kebutuhan",
    detailPh: "Ceritakan hasil yang Anda bayangkan, contoh yang Anda suka, jumlah halaman, dll.",
    send: "Kirim permintaan",
    sending: "Mengirim…",
    sent: "Permintaan terkirim. Saya akan membalas dengan penawaran.",
    continueWa: "Lanjutkan di WhatsApp agar lebih cepat",
  },
  services: {
    kicker: "Layanan",
    title: "Yang bisa saya kerjakan untuk Anda",
    subtitle: "Harga jelas di depan, bisa dicoba dulu, dan dikerjakan langsung oleh saya tanpa perantara.",
    from: "Mulai",
    perYear: "/thn",
    byQuote: "Harga sesuai kebutuhan",
    items: [
      { title: "Undangan Pernikahan Digital", desc: "Undangan web dengan nama tamu, RSVP, ucapan, galeri, musik, dan peta lokasi.", points: ["Coba isi gratis sebelum bayar", "Pilih isi sendiri atau terima beres", "Aktif 6–12 bulan, bisa selamanya"], cta: "Coba gratis" },
      { title: "Website Sekolah & Lembaga", desc: "Website resmi sekolah, madrasah, pondok pesantren, dan lembaga dengan template siap pakai.", points: ["Template dengan live demo", "Domain .sch.id dibantu", "Beli putus atau langganan"], cta: "Lihat template" },
      { title: "Pengetikan & Office", desc: "Pengetikan naskah, surat, laporan, dan tabel Excel, termasuk editing dan perapian dokumen yang sudah ada.", points: ["Rapi sesuai format yang diminta", "Bisa merapikan dokumen lama", "Harga menyesuaikan jumlah halaman"], cta: "Pesan" },
      { title: "Template & Produk Digital", desc: "Template editing video/foto dan produk digital siap pakai, langsung unduh setelah bayar.", points: ["Langsung unduh", "Siap pakai", "Bisa dipakai berulang"], cta: "Lihat koleksi" },
    ],
    customLine: "Butuh yang dibuat khusus, seperti website toko, company profile, atau desain?",
    steps: [
      { title: "Konsultasi", desc: "Ceritakan kebutuhan lewat WhatsApp atau form kontak; saya beri saran dan harga." },
      { title: "Pengerjaan", desc: "Saya kerjakan dan kirim pratinjau. Revisi sesuai ketentuan paket." },
      { title: "Tayang", desc: "Website atau undangan online, lengkap dengan panduan pemakaian." },
    ],
  },
  footer: { terms: "Syarat & Ketentuan", privacy: "Kebijakan Privasi", faq: "FAQ", contact: "Kontak", refund: "Kebijakan Refund", rights: "Hak cipta dilindungi.", built: "Dibuat dengan sepenuh hati.", payWith: "Pembayaran:", payOnline: ["QRIS", "Virtual Account", "E-wallet", "Gerai ritel"], payManual: ["Transfer bank"] },
  common: { lang: "Bahasa", close: "Tutup", loading: "Memuat…", error: "Terjadi kesalahan. Coba lagi." },
};

type Dict = typeof id;

const en: Dict = {
  nav: { home: "Home", services: "Services", about: "About", skills: "Skills", portfolio: "Portfolio", shop: "Shop", contact: "Contact", hire: "Get in Touch", cart: "Cart", menu: "Menu", lang: "Language", login: "Sign in", account: "My account" },
  hero: { hello: "Hi, I'm", viewWork: "View Portfolio", viewServices: "View Services", consult: "Chat on WhatsApp", available: "Available for Projects", busy: "Fully Booked", scroll: "Scroll down" },
  about: { title: "About Me", kicker: "Who I am", years: "Years of experience", projects: "Projects completed", fields: "Fields of expertise", location: "Location", heading: "Happy to help through code and craft.", more: "Skills & experience" },
  skills: { title: "Skills", kicker: "What I do", heading: "Code, design, video, and documents — done right.", empty: "Coming soon" },
  portfolio: { title: "Portfolio", kicker: "Selected work", all: "All", empty: "No work in this category yet.", detail: "View details", tools: "Tools & technology", demo: "Live preview", repo: "Source code", back: "Back to portfolio", gallery: "Gallery", video: "Video", heading: "Work I have delivered.", subtitle: "Websites, graphic design, video, and business documents for clients and personal projects.", featured: "Featured" },
  experience: { title: "Experience", kicker: "Journey", WORK: "Career", EDUCATION: "Education", CERTIFICATION: "Certification", present: "Present", issued: "Issued", heading: "Career, education & certifications." },
  shopTeaser: { title: "Products & Services", kicker: "Creative shop", subtitle: "Ready-to-use digital assets and creative services with clear pricing.", cta: "See all products", from: "From" },
  shop: { title: "Shop", subtitle: "Digital invitations, websites, and creative services with clear packages and prices. See the demo first, order when it fits.", all: "All", digital: "Digital Products", service: "Services", addToCart: "Add to cart", inCart: "In cart", buyNow: "Buy now", delivery: "Estimated delivery", days: "days", instant: "Instant download after payment", empty: "No products yet.", consult: "Need something custom? Chat on WhatsApp", back: "Back to shop", includes: "Details", brief: "After payment, you fill in a brief", notFound: "Product not found.", variantTemplate: "Template", variantCustom: "Custom", variantHint: "Template: ready-made design, more affordable. Custom: a design made just for you.", from: "From", viewDemo: "View demo", invitation: "Invitation", selfServe: "Do it yourself or done for you", tryFree: "Try it free", invitationHint: "Fill in names, date and photo first for free. Pay once you like it, then the full invitation goes live.", chooseAddress: "Choose your invitation address", addressHint: "Lowercase letters, numbers, hyphens. Example: budi-ani", addressFree: "Address available", creating: "Creating…", packagesTitle: "Choose a package", packagesHint: "Every package can be tried free first: pick an address, fill in names & date, then pay once you like it.", popular: "Most popular", choosePackage: "Choose this package", chosen: "Selected package", addonsTitle: "Add-ons", addonsHint: "Optional — ticked at checkout, the total is calculated automatically.", activeForever: "lifetime active period", categories: { undangan: "Digital Invitations", website: "Websites", office: "Typing & Office", desain: "Graphic Design", editing: "Editing Templates", digital: "Digital Products", lainnya: "Others" }, seeAll: "See all", customCta: "Custom Order", customBannerTitle: "Need something made just for you?", customBannerText: "Invitations, websites, design, or document typing built to your needs. Pricing follows the complexity and your budget.", customFromProduct: "Need a custom version? Request a quote", reviews: "Customer reviews", reviewsCount: "reviews", noReviews: "No reviews yet." },
  cart: { title: "Cart", empty: "Your cart is empty.", browse: "Browse products", remove: "Remove", total: "Total", checkout: "Proceed to payment", name: "Full name", email: "Email", whatsapp: "WhatsApp number", emailHint: "Used for order confirmation.", pay: "Pay now", processing: "Processing…", removed: "Some products are no longer available and were removed from your cart.", secure: "Payments are securely processed by a licensed payment provider (QRIS, bank VA, and more).", tooMany: "Too many attempts. Please try again in {m} min.", unavailable: "Payment is not available yet. Please contact us on WhatsApp.", invalid: "Please check the buyer details.", nameMin: "Name must be at least 2 characters", emailInvalid: "Please enter a valid email", waInvalid: "Invalid WhatsApp number", buyer: "Buyer details", items: "items", agree: "By paying, you agree that digital products are non-refundable once downloaded, and to our", terms: "Terms & Conditions.", manualSecure: "Payment by bank transfer. Transfer instructions appear after the order is created.", placeOrder: "Place order" },
  account: { title: "My account", loginTitle: "Sign in to your account", loginHint: "Sign in with Google to keep all your orders & invitations in one place — no need to save order links. Orders with the same email appear automatically.", google: "Sign in with Google", notReady: "Account sign-in is not available yet. Open your order using the link you received when ordering.", failed: "Google sign-in failed. Please try again.", canceled: "Sign-in canceled.", orders: "My orders", viewAll: "View all orders", whereTitle: "Once signed in:", where: ["Click your profile photo at the top right to see your latest orders.", "Check the payment status: Awaiting payment, Paid, or Expired.", "Open an order to download products, send a brief, open the invitation editor, or leave a review.", "Every order is listed under View all orders (My account page)."], noOrders: "No orders in this account yet. Orders placed with {email} will appear automatically.", open: "Open order", logout: "Sign out", delete: "Delete account", deleteConfirm: "Delete your account? Your orders remain and can be opened via their order links, but are no longer kept in an account.", saveToAccount: "Save this order to my account", saved: "This order is saved to your account.", loginToSave: "Sign in with Google to save this order to your account", savedToast: "Order saved to your account.", otherAccount: "This order is saved to another account." },
  order: { title: "Order", code: "Order code", saveLink: "Save this page link — you need it to download products and send briefs.", PENDING: "Awaiting payment", PAID: "Paid", EXPIRED: "Expired", FAILED: "Failed", continuePay: "Continue payment", refresh: "Check status", download: "Download", downloadsLeft: "downloads left", briefTitle: "Send brief", briefHint: "Describe what you need in detail.", briefFiles: "Attachments (optional, max 3 JPG/PNG/WEBP/PDF files, 10 MB)", sendBrief: "Send brief", briefSent: "Brief sent", WAITING_BRIEF: "Waiting for brief", IN_PROGRESS: "In progress", DONE: "Done", note: "Note", help: "Need help? WhatsApp", notFound: "Order not found or the link is invalid.", briefShort: "Brief must be at least 10 characters.", briefFilesBad: "Attachments must be JPG, PNG, WEBP, or PDF, max 3 files of 10 MB.", briefDone: "Brief already sent.", payFirst: "Complete the payment first to download or send a brief.", limitReached: "Download limit reached. Contact us on WhatsApp.", items: "Items", total: "Total", paidAt: "Paid", buyer: "Buyer", tooMany: "Too many attempts. Please try again later.", backShop: "Back to shop", manualTitle: "How to pay", manualHint: "Transfer exactly {total}, then confirm on WhatsApp quoting your order code. The status changes to Paid once we verify it.", confirmWa: "Confirm payment on WhatsApp", noPaymentInfo: "Contact us on WhatsApp to get the bank account details.", openEditor: "Open invitation editor", editorHint: "This creates a new edit link; the old edit link stops working.", reviewTitle: "Leave a review", reviewStars: "Your rating", reviewPickStars: "Pick a star rating first.", reviewName: "Display name", reviewComment: "Tell us about your experience (optional)", reviewSend: "Send review", reviewThanks: "Thank you! Your review appears once we have checked it.", reviewExists: "You have already reviewed this item.", reviewInvalid: "Check the stars, name (min. 2 letters) and review (max. 1000 characters).", reviewPending: "Your review is being checked.", reviewApproved: "Your review is live. Thank you!", reviewRejected: "Your review was not published." },
  contact: { title: "Contact", kicker: "Let's work together", subtitle: "Have a website, invitation, or design project, or need typing services? Send a message.", name: "Name", email: "Email", subject: "Subject (optional)", message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent. Thank you!", heading: "Have an idea? Let's make it real.", location: "Location", response: "Response time", responseValue: "Usually within 24 hours", namePh: "Your name", emailPh: "you@email.com", subjectPh: "Website, invitation, logo design, typing, …", messagePh: "Tell me about your needs, deadline, and goals…", privacy: "Your data is stored securely and never shared.", fix: "Please fix the highlighted fields.", tooMany: "Too many messages. Please try again in {m} min.", busy: "Server is busy. Please try again or email me directly.", nameMin: "Name must be at least 2 characters", waInvalid: "Invalid WhatsApp number", emailInvalid: "Please enter a valid email", bodyMin: "Message must be at least 10 characters" },
  custom: {
    title: "Custom Order",
    subtitle: "Tell me what you need. Custom work has no fixed price: it follows the complexity, timeline, and your budget.",
    steps: [
      { title: "Describe your needs", desc: "Fill in the form below: type of work, the result you picture, and the deadline." },
      { title: "Get a quote", desc: "I reply via WhatsApp or email with the scope and price." },
      { title: "Work begins", desc: "Once agreed and the deposit is in, work starts on schedule." },
    ],
    kind: "Type of work",
    name: "Name",
    email: "Email",
    whatsapp: "WhatsApp (optional)",
    budget: "Estimated budget (optional)",
    budgets: ["< Rp250k", "Rp250k – Rp1M", "Rp1M – Rp3M", "> Rp3M", "Not sure yet"],
    deadline: "Deadline (optional)",
    deadlinePh: "e.g. end of January",
    detail: "What you need",
    detailPh: "Describe the result you picture, examples you like, number of pages, etc.",
    send: "Send request",
    sending: "Sending…",
    sent: "Request sent. I'll reply with a quote.",
    continueWa: "Continue on WhatsApp for a faster reply",
  },
  services: {
    kicker: "Services",
    title: "What I can build for you",
    subtitle: "Clear upfront pricing, try before you pay, and done by me directly with no middleman.",
    from: "From",
    perYear: "/yr",
    byQuote: "Priced to your needs",
    items: [
      { title: "Digital Wedding Invitations", desc: "Web invitations with guest names, RSVP, wishes, gallery, music, and location map.", points: ["Try it free before paying", "Do it yourself or done for you", "Active 6–12 months, or forever"], cta: "Try free" },
      { title: "School & Organization Websites", desc: "Official websites for schools, madrasahs, Islamic boarding schools, and organizations with ready-made templates.", points: ["Templates with live demos", ".sch.id domain assistance", "One-time or yearly plan"], cta: "View templates" },
      { title: "Typing & Office", desc: "Typing of manuscripts, letters, reports, and Excel sheets, including editing and tidying existing documents.", points: ["Neatly in the format you need", "Can tidy up old documents", "Priced by page count"], cta: "Order" },
      { title: "Templates & Digital Products", desc: "Video/photo editing templates and ready-to-use digital products, downloadable right after payment.", points: ["Instant download", "Ready to use", "Reusable"], cta: "Browse" },
    ],
    customLine: "Need something made just for you, like a store website, company profile, or design?",
    steps: [
      { title: "Consult", desc: "Tell me what you need via WhatsApp or the contact form; I'll suggest an approach and a price." },
      { title: "Build", desc: "I build it and send a preview. Revisions as included in your package." },
      { title: "Launch", desc: "Your website or invitation goes live, with a usage guide." },
    ],
  },
  footer: { terms: "Terms & Conditions", privacy: "Privacy Policy", faq: "FAQ", contact: "Contact", refund: "Refund Policy", rights: "All rights reserved.", built: "Crafted with care.", payWith: "Payment:", payOnline: ["QRIS", "Virtual Account", "E-wallet", "Retail outlets"], payManual: ["Bank transfer"] },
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
