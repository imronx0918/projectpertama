import {
  ArrowRight, BadgeCheck, ChevronDown, ClipboardList, Clock3, FileSignature, Globe2, LayoutDashboard, Megaphone, MessageCircle,
  MonitorSmartphone, Palette, Presentation, Rocket, Search, ServerCog, ShieldCheck, UserPlus, type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { TemplateMockup } from "./TemplateMockup";

const TRUST: [LucideIcon, string][] = [
  [Clock3, "3–7 hari kerja"],
  [Globe2, "Bantuan domain .sch.id"],
  [ClipboardList, "Input data awal"],
  [Presentation, "Pelatihan operator"],
];

/** `consultLink` = link WhatsApp admin; null → form kontak. */
const consultProps = (link: string | null) => (link ? { href: link, target: "_blank", rel: "noopener noreferrer" } : { href: "/#contact" });

export function CatalogHero({ consultLink }: { consultLink: string | null }) {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-32 sm:pt-36">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid bg-[size:44px_44px] mask-radial opacity-40" />
      <div aria-hidden className="absolute -left-40 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[120px]" />
      <div aria-hidden className="absolute -right-24 bottom-0 -z-10 h-[360px] w-[360px] rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="container grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Jasa Pembuatan Website Sekolah
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-crisp sm:text-5xl xl:text-[3.5rem]">
              Website resmi sekolah yang <span className="text-brand">siap dilihat asesor, orang tua, dan calon siswa.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Visitasi akreditasi butuh profil dan dokumen yang mudah ditunjukkan, orang tua menunggu informasi yang terbuka, dan calon siswa mendaftar
              lewat ponsel. Kami siapkan website sekolah lengkap dengan domain resmi <span className="font-mono text-crisp">.sch.id</span> — Bapak/Ibu cukup
              memilih template dan mengirimkan data.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#template" className="btn-primary px-6 py-3">
                Lihat Pilihan Template <ArrowRight size={16} />
              </a>
              <a {...consultProps(consultLink)} className="btn-ghost px-6 py-3">
                <MessageCircle size={16} className="text-emerald-400" /> Konsultasi via WhatsApp
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-3 text-sm text-slate-300 sm:grid-cols-4">
              {TRUST.map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon size={16} className="shrink-0 text-accent2" /> {label}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div className="relative aspect-[5/4]">
            <TemplateMockup slug="al-mizan-terpadu" className="absolute right-0 top-0 w-[78%] rotate-[4deg] opacity-80" />
            <TemplateMockup slug="cendekia-modern" className="absolute left-0 top-[18%] w-[78%] -rotate-[3deg] opacity-90" />
            <TemplateMockup slug="nusantara-akademika" className="absolute bottom-0 right-[6%] w-[78%]" />
          </div>
          <span className="absolute -left-2 bottom-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-zbg/90 px-3 py-1.5 text-xs font-medium text-emerald-300 shadow-lg backdrop-blur sm:-left-6">
            <ShieldCheck size={14} /> .sch.id + SSL
          </span>
          <span className="absolute -right-1 top-8 inline-flex items-center gap-1.5 rounded-full border border-accent2/30 bg-zbg/90 px-3 py-1.5 text-xs font-medium text-accent2 shadow-lg backdrop-blur sm:-right-4">
            <UserPlus size={14} /> PPDB Online
          </span>
        </Reveal>
      </div>
    </section>
  );
}

const REASONS: [LucideIcon, string, string][] = [
  [BadgeCheck, "Siap untuk akreditasi", "Profil, visi-misi, data guru, dan program sekolah tersaji rapi — mudah ditunjukkan saat visitasi maupun penilaian."],
  [Megaphone, "Informasi terbuka & cepat", "Pengumuman, agenda, dan laporan kegiatan langsung sampai ke orang tua dan masyarakat, tanpa menunggu edaran kertas."],
  [UserPlus, "PPDB lebih mudah", "Calon peserta didik melihat jalur, syarat, dan jadwal pendaftaran dari ponsel tanpa harus datang ke sekolah."],
];

export function ReasonsStrip() {
  return (
    <section aria-label="Manfaat website sekolah" className="border-y border-white/5 bg-ink/60">
      <ul className="container grid gap-px py-2 md:grid-cols-3">
        {REASONS.map(([Icon, title, body], i) => (
          <Reveal as="li" key={title} delay={i * 0.05} className="flex gap-4 px-1 py-7 md:px-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-accent2">
              <Icon size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-crisp">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{body}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

const FACILITIES: [LucideIcon, string, string][] = [
  [Globe2, "Bantuan domain .sch.id", "Format surat kuasa & berkas kami siapkan, sekolah cukup menandatangani."],
  [ServerCog, "Hosting cepat + SSL", "Alamat aman HTTPS dan server yang dipantau."],
  [MonitorSmartphone, "Responsif penuh", "Nyaman dibuka di HP, tablet, maupun laptop."],
  [LayoutDashboard, "Panel admin operator", "Ubah berita, galeri, dan pengumuman tanpa koding."],
  [ClipboardList, "Input data awal", "Profil, sambutan, guru, dan berita awal kami masukkan."],
  [Presentation, "Pelatihan operator", "Sesi online singkat + panduan bergambar."],
  [Search, "SEO dasar", "Judul, deskripsi, dan peta situs agar mudah ditemukan di Google."],
  [Palette, "Sesuai identitas sekolah", "Logo, warna, dan menu disesuaikan."],
];

export function FacilitiesSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> Fasilitas setiap paket
          </span>
          <h2 className="section-title mt-4">Terima beres, dari domain sampai operator siap.</h2>
        </Reveal>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {FACILITIES.map(([Icon, title, body]) => (
            <li key={title} className="bg-zbg p-6 transition hover:bg-ink">
              <Icon size={22} className="text-accent2" strokeWidth={1.75} />
              <h3 className="mt-4 font-semibold text-crisp">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS: [LucideIcon, string, string][] = [
  [MonitorSmartphone, "Pilih template & skema bayar", "Coba Live Demo, lalu tekan Pesan Paket Ini. Pesanan langsung terkirim ke WhatsApp admin."],
  [FileSignature, "Konsultasi & kirim berkas", "Kirim logo, profil, foto kegiatan, serta SK Pendirian/Izin Operasional untuk domain .sch.id."],
  [Rocket, "Pengerjaan 3–7 hari kerja", "Kami bangun website, memasukkan data awal, dan mengajukan domain resmi sekolah."],
  [ShieldCheck, "Serah terima & pelatihan", "Website online di domain .sch.id, operator dilatih mengelola konten sendiri."],
];

export function OrderFlowSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/5 bg-ink/40 py-20 sm:py-24">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> Alur pemesanan
          </span>
          <h2 className="section-title mt-4">Empat langkah sampai website sekolah online.</h2>
        </Reveal>
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([Icon, title, body], i) => (
            <Reveal as="li" key={title} delay={i * 0.06} className="relative rounded-2xl border border-white/10 bg-zbg p-6">
              <span className="font-mono text-xs text-slate-500">0{i + 1}</span>
              <span className="mt-3 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-white">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-semibold text-crisp">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FAQS: [string, string][] = [
  [
    "Apa saja syarat pengurusan domain .sch.id?",
    "Domain .sch.id khusus untuk satuan pendidikan resmi. Umumnya diperlukan scan SK Pendirian atau Izin Operasional sekolah, Surat Kuasa yang ditandatangani Kepala Sekolah, serta identitas penanggung jawab. Format surat kuasanya kami sediakan, dan pengajuannya kami dampingi sampai domain aktif.",
  ],
  [
    "Berapa lama proses pembuatan website?",
    "Sekitar 3–7 hari kerja setelah data dan berkas lengkap: lebih cepat untuk Nusantara Akademika, lebih lama untuk Al-Mizan Terpadu yang memiliki banyak unit. Verifikasi domain .sch.id berjalan bersamaan; selama menunggu, website sudah bisa dipratinjau di alamat sementara.",
  ],
  [
    "Apakah data awal sekolah dibantu input?",
    "Ya. Kirimkan profil, visi-misi, sambutan kepala sekolah, data guru & tenaga kependidikan, foto kegiatan, dan beberapa berita terbaru melalui WhatsApp atau Google Drive. Tim kami yang memasukkannya, sehingga website langsung tampil lengkap saat diserahkan.",
  ],
  [
    "Apa bedanya Beli Putus dan Langganan Tahunan?",
    "Beli Putus dibayar sekali dan kode sumber menjadi milik sekolah; mulai tahun kedua sekolah hanya membayar perpanjangan domain & hosting. Langganan Tahunan biaya awalnya jauh lebih ringan dan sudah mencakup domain, hosting, backup, pembaruan keamanan, serta dukungan teknis selama berlangganan.",
  ],
  [
    "Apakah operator sekolah bisa mengubah isi dan tampilan sendiri?",
    "Bisa. Setiap paket dilengkapi panel admin untuk menambah berita, pengumuman, galeri, dan data sekolah tanpa koding, ditambah pelatihan online singkat. Logo, warna aksen, dan menu juga kami sesuaikan dengan identitas sekolah sejak awal.",
  ],
];

export function FaqSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> FAQ
          </span>
          <h2 className="section-title mt-4">Pertanyaan yang sering diajukan sekolah.</h2>
          <p className="mt-4 text-slate-400">Belum menemukan jawabannya? Tanyakan langsung — kami biasa membalas di hari yang sama.</p>
        </Reveal>
        <div className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.02] lg:col-span-8">
          {FAQS.map(([q, a]) => (
            <details key={q} className="group px-5 sm:px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium text-crisp [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown size={18} className="shrink-0 text-slate-500 transition group-open:rotate-180 group-open:text-accent2" />
              </summary>
              <p className="-mt-1 pb-5 text-sm leading-relaxed text-slate-400">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ consultLink }: { consultLink: string | null }) {
  return (
    <section className="pb-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-accent/20 via-ink to-accent2/10 px-6 py-12 text-center sm:px-12">
          <div aria-hidden className="absolute inset-0 bg-grid bg-[size:36px_36px] opacity-30 mask-radial" />
          <h2 className="relative text-2xl font-semibold tracking-tight text-crisp sm:text-3xl">Siap memiliki website resmi sekolah?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-slate-300">Konsultasi gratis — ceritakan kebutuhan sekolah Anda, kami bantu memilih paket yang paling tepat.</p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <a {...consultProps(consultLink)} className="btn-primary px-6 py-3">
              <MessageCircle size={16} /> Konsultasi Gratis
            </a>
            <a href="#template" className="btn-ghost px-6 py-3">
              Bandingkan Template
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
