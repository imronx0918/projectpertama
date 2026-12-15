/**
 * Generator template cerdas berbasis daftar isi — dipakai saat API key AI belum diisi
 * (atau sebagai cadangan per-bab bila panggilan AI gagal). Seluruh teks diturunkan dari
 * judul bab/sub-bab, CP resmi, model pembelajaran, jenjang, dan konsentrasi keahlian.
 */
import type { BabInput, BabRencana } from "@/lib/types";
import { normalisasiMapel } from "@/lib/kurikulum/fase";
import { profilUntukMapel } from "@/lib/kurikulum/profil";
import type { GenContext } from "./context";
import type { KontenBab, RencanaAI, RencanaBabAI } from "./schema";
import { awalanKerja, gabung, lc, seeded, ucFirst } from "./teks";

export type Kategori =
  | "matematika" | "bahasa" | "sains" | "sosial" | "pancasila" | "agama"
  | "informatika" | "seni" | "pjok" | "kejuruan" | "umum";

export function kategoriMapel(ctx: GenContext): Kategori {
  if (ctx.kejuruan) return "kejuruan";
  const m = normalisasiMapel(ctx.input.mapel);
  if (/matematika/.test(m)) return "matematika";
  if (/bahasa|sastra/.test(m)) return "bahasa";
  if (/ipas|ipa\b|ilmu pengetahuan alam|fisika|kimia|biologi|projek/.test(m)) return /ipas|sosial/.test(m) && !/projek/.test(m) ? "sains" : "sains";
  if (/ips|sosial|sejarah|geografi|ekonomi|sosiologi/.test(m)) return "sosial";
  if (/pancasila|ppkn|kewarganegaraan/.test(m)) return "pancasila";
  if (/agama|budi pekerti|akidah|fikih|quran|hadis/.test(m)) return "agama";
  if (/informatika|koding|kecerdasan|tik/.test(m)) return "informatika";
  if (/seni|prakarya|budaya|musik|tari|teater|rupa/.test(m)) return "seni";
  if (/jasmani|olahraga|pjok/.test(m)) return "pjok";
  return "umum";
}

const MANFAAT: Record<Kategori, string> = {
  matematika: "menyelesaikan masalah sehari-hari seperti berbelanja, mengukur, dan mengambil keputusan berdasarkan data secara logis",
  bahasa: "berkomunikasi secara efektif, memahami informasi secara kritis, dan mengekspresikan gagasan dengan santun",
  sains: "menjelaskan fenomena alam di sekitar secara ilmiah serta menjaga diri dan lingkungan",
  sosial: "memahami lingkungan sosial, sejarah, dan aktivitas ekonomi masyarakat untuk bersikap bijak",
  pancasila: "menjadi warga negara yang menghargai keberagaman serta memahami hak dan kewajibannya",
  agama: "mengamalkan ajaran agama dan akhlak mulia dalam kehidupan sehari-hari",
  informatika: "memanfaatkan teknologi secara bijak dan menyelesaikan persoalan secara sistematis",
  seni: "mengekspresikan diri secara kreatif dan menghargai karya seni serta budaya",
  pjok: "menjaga kebugaran, kesehatan, dan sportivitas dalam kehidupan sehari-hari",
  kejuruan: "bekerja secara profesional sesuai standar dunia usaha, dunia industri, dan dunia kerja (DUDIKA)",
  umum: "mengaitkan pengetahuan dengan kehidupan nyata dan lingkungan sekitar",
};

function latar(ctx: GenContext): string {
  if (ctx.kejuruan) return `tempat kerja/industri bidang ${ctx.konsentrasi?.programKeahlian ?? ctx.input.konsentrasi ?? "keahlian"}`;
  if (ctx.input.jenjang === "SD") return "rumah, sekolah, dan lingkungan sekitar";
  if (ctx.input.jenjang === "SMP") return "lingkungan sekolah dan masyarakat";
  return "kehidupan sehari-hari dan dunia kerja";
}

const SARANA: Record<Kategori, string[]> = {
  matematika: ["Alat peraga matematika dan kertas berpetak", "Kalkulator (bila diperlukan)"],
  bahasa: ["Contoh teks/bacaan autentik (koran, majalah, artikel daring)", "Kamus Besar Bahasa Indonesia (KBBI) daring"],
  sains: ["Alat dan bahan praktikum sederhana", "Lembar pengamatan"],
  sosial: ["Peta, atlas, dan sumber berita terkini", "Gambar/video dokumenter"],
  pancasila: ["Teks Pancasila dan UUD NRI 1945", "Artikel/berita kasus kontekstual"],
  agama: ["Al-Qur'an/kitab suci dan terjemahan", "Media gambar/video kisah teladan"],
  informatika: ["Komputer/laptop dengan aplikasi yang relevan", "Koneksi internet"],
  seni: ["Alat dan bahan berkarya seni", "Contoh karya seni"],
  pjok: ["Lapangan/area olahraga yang aman", "Peralatan olahraga (bola, cone, peluit)"],
  kejuruan: ["Ruang praktik/bengkel sesuai standar industri", "Peralatan praktik, job sheet, dan Alat Pelindung Diri (APD)"],
  umum: ["Media pembelajaran yang relevan"],
};

/* ───────────── Daftar isi dari CP (bila guru mengosongkan dan katalog tidak tersedia) ───────────── */

export function babDariCP(ctx: GenContext): BabInput[] {
  const { elemen, capaianUmum } = ctx.cp;
  let topik: { judul: string; sub: string[] }[];
  const generik = ctx.cp.sumber === "generik";
  if (elemen.length >= 4 || generik) {
    topik = elemen.map((e) => {
      const judul = generik ? `${e.nama} ${ctx.input.mapel}` : e.nama;
      const sub = e.deskripsi
        .split(/;|, serta | serta /)
        .map((s) => ucFirst(s.replace(/\.$/, "").trim()))
        .filter((s) => s.length > 3 && s.split(" ").length >= 2)
        .slice(0, 3);
      return { judul, sub: sub.length >= 2 ? sub : [`Konsep dasar ${lc(judul)}`, `Latihan dan penerapan ${lc(judul)}`] };
    });
  } else {
    const isi = capaianUmum.replace(/^.*?\b(mampu|memahami|dapat)\b\s*/i, "").replace(/\.$/, "");
    const parts = isi
      .split(/,\s*(?:serta\s+|dan\s+)?|\s+serta\s+/)
      .map((p) => p.trim().replace(/^(me\w+|ber\w+)\s+/i, ""))
      .filter((p) => p.length > 3 && p.split(" ").length >= 2);
    topik = (parts.length >= 3 ? parts : elemen.map((e) => e.nama)).map((p) => ({
      judul: ucFirst(p),
      sub: [`Konsep dasar ${lc(p)}`, `Penerapan ${lc(p)} dalam kehidupan sehari-hari`],
    }));
  }
  const half = Math.ceil(topik.length / 2);
  const pilih = ctx.input.semester === "Ganjil" ? topik.slice(0, half) : topik.slice(half);
  const offset = ctx.input.semester === "Ganjil" ? 0 : half;
  return (pilih.length ? pilih : topik).map((t, i) => ({
    no: offset + i + 1,
    judul: t.judul,
    subBab: t.sub.map((s, j) => ({ kode: String.fromCharCode(65 + j), judul: s })),
  }));
}

/* ───────────── Pemetaan Bab → CP & TP ───────────── */

const STOP = new Set("dan di ke dari yang untuk pada dengan dalam atau serta oleh sebagai secara bab sub kita mengenal memahami".split(" "));
const tokens = (s: string) => normalisasiMapel(s).split(" ").filter((w) => w.length > 2 && !STOP.has(w));

/** Skor kemiripan kata antara bab dan elemen CP → elemen paling relevan. */
export function petakanElemen(ctx: GenContext, bab: BabInput, idx: number): string[] {
  const el = ctx.cp.elemen;
  if (!el.length) return [];
  const babTok = new Set(tokens([bab.judul, ...bab.subBab.map((s) => s.judul)].join(" ")));
  const scored = el
    .map((e, i) => {
      const t = tokens(`${e.nama} ${e.deskripsi}`);
      const hit = t.filter((w) => babTok.has(w) || [...babTok].some((b) => b.length > 4 && (w.startsWith(b.slice(0, 5)) || b.startsWith(w.slice(0, 5))))).length;
      return { nama: e.nama, skor: hit / Math.sqrt(t.length + 1), i };
    })
    .sort((a, b) => b.skor - a.skor);
  const best = scored.filter((s) => s.skor > 0.15).slice(0, 2).map((s) => s.nama);
  if (best.length) return best;
  // Tidak ada kecocokan kata → elemen "pemahaman" + "keterampilan proses" (jika ada) atau rotasi.
  const proses = el.find((e) => /proses|keterampilan/i.test(e.nama));
  const utama = el[idx % el.length].nama;
  return proses && proses.nama !== utama ? [utama, proses.nama] : [utama];
}

type Level = "C1" | "C2" | "C3" | "C4" | "C5" | "C6";
/** Pola kata kerja operasional; {x} = lingkup materi. */
const KKO: Record<Level, string[]> = {
  C1: ["menyebutkan {x}", "mengenali {x}"],
  C2: ["menjelaskan konsep {x}", "mengidentifikasi {x}", "menguraikan {x}"],
  C3: ["menerapkan konsep {x}", "menggunakan konsep {x}"],
  C4: ["menganalisis {x}", "membandingkan {x}"],
  C5: ["mengevaluasi penerapan {x}", "menyimpulkan hasil kajian tentang {x}"],
  C6: ["merancang solusi sederhana yang berkaitan dengan {x}", "menyusun karya/produk yang berkaitan dengan {x}"],
};
const KKO_KATEGORI: Partial<Record<Kategori, Partial<Record<Level, string[]>>>> = {
  matematika: {
    C3: ["menghitung {x}", "menerapkan konsep {x}"],
    C4: ["menganalisis permasalahan yang berkaitan dengan {x}"],
    C5: ["menyelesaikan masalah kontekstual yang berkaitan dengan {x}"],
    C6: ["menyelesaikan masalah kontekstual yang berkaitan dengan {x}"],
  },
  bahasa: {
    C3: ["menerapkan kaidah {x}", "menggunakan {x}"],
    C5: ["menilai {x}"],
    C6: ["menyusun {x}", "menulis {x}"],
  },
  sains: {
    C3: ["menerapkan konsep {x}", "melakukan percobaan sederhana tentang {x}"],
    C5: ["menyimpulkan hasil penyelidikan tentang {x}"],
  },
  kejuruan: {
    C3: ["menerapkan {x}", "mempraktikkan {x}"],
    C4: ["menganalisis {x}", "memeriksa {x}"],
    C5: ["mengevaluasi hasil kerja {x}", "melakukan pengujian {x}"],
    C6: ["merancang dan mempraktikkan {x}"],
  },
  informatika: { C6: ["membuat program/artefak sederhana tentang {x}"] },
};

function levelUntuk(ctx: GenContext, i: number, n: number): Level {
  const rendah = ctx.fase === "A" || ctx.fase === "B";
  const urut: Level[] = rendah ? ["C1", "C2", "C3", "C3"] : ctx.fase === "C" ? ["C2", "C3", "C4", "C4"] : ctx.kejuruan ? ["C2", "C3", "C4", "C6"] : ["C2", "C3", "C4", "C5"];
  if (n === 1) return urut[1];
  const pos = Math.round((i / Math.max(n - 1, 1)) * (urut.length - 1));
  return urut[Math.min(pos, urut.length - 1)];
}

function kondisi(ctx: GenContext, i: number): string {
  const k = ctx.model.key;
  const opsi: Record<string, string[]> = {
    discovery: ["Melalui kegiatan mengamati dan menggali informasi dari buku pegangan", "Melalui diskusi kelompok dan pengolahan data"],
    pbl: ["Melalui pemecahan masalah kontekstual secara berkelompok", "Melalui penyelidikan dan diskusi kelompok"],
    pjbl: ["Melalui kegiatan proyek berkelompok", "Melalui perancangan dan pengerjaan proyek"],
    inquiry: ["Melalui kegiatan penyelidikan terbimbing", "Melalui pengamatan dan percobaan sederhana"],
    tefa: ["Melalui praktik kerja berbasis order/job sheet sesuai SOP industri", "Melalui simulasi pekerjaan nyata di ruang praktik"],
    kooperatif: ["Melalui kerja sama dalam tim belajar", "Melalui diskusi dan kuis tim"],
    mendalam: ["Melalui pengalaman belajar memahami dan mengaplikasi", "Melalui eksplorasi kontekstual dan refleksi"],
  };
  const list = opsi[k] ?? opsi.discovery;
  return list[i % list.length];
}

function kriteria(ctx: GenContext, level: Level): string {
  if (ctx.kejuruan) return level >= "C3" ? "sesuai SOP dan prinsip K3LH" : "dengan tepat";
  return { C1: "dengan benar", C2: "dengan tepat", C3: "dengan benar dan runtut", C4: "secara logis", C5: "secara kritis dan bertanggung jawab", C6: "secara kreatif" }[level];
}

export function rumuskanTP(ctx: GenContext, lingkup: string[], i: number, n: number, seedKey: string) {
  const level = levelUntuk(ctx, i, n);
  const rnd = seeded(seedKey);
  const first = lingkup[0] ?? "";
  const verbAwal = awalanKerja(first);
  const lingkupLc = gabung(lingkup.map((l) => lc(l)));
  let perilaku: string;
  if (verbAwal && lingkup.length === 1) {
    perilaku = lc(first);
  } else {
    const pola = KKO_KATEGORI[kategoriMapel(ctx)]?.[level] ?? KKO[level];
    const tpl = pola[Math.floor(rnd() * pola.length)];
    const obj = gabung(lingkup.map((l) => (awalanKerja(l) ? lc(l).replace(/^\S+\s*/, "") || lc(l) : lc(l))));
    perilaku = tpl.replace("konsep {x}", /^konsep\b/.test(obj) ? "{x}" : "konsep {x}").replace("{x}", obj);
  }
  const rumusan = `${kondisi(ctx, i)}, peserta didik mampu ${perilaku} ${kriteria(ctx, level)}.`;
  return { rumusan, kompetensi: perilaku.split(" ")[0], lingkupMateri: ucFirst(lingkupLc), levelKognitif: level };
}

/** Rencana (pemetaan Bab → CP → TP) versi template. JP dihitung terpisah oleh perencana. */
export function rencanaTemplate(ctx: GenContext, babList: BabInput[]): RencanaAI {
  return {
    bab: babList.map((b, bi): RencanaBabAI => {
      const subs = b.subBab.length ? b.subBab.map((s) => s.judul) : [b.judul];
      // 1 TP per sub-bab, maksimal 4 TP per bab (sub-bab dikelompokkan bila lebih).
      const nTp = Math.min(Math.max(subs.length, b.subBab.length ? 1 : 2), 4);
      const groups: string[][] = Array.from({ length: nTp }, () => []);
      if (b.subBab.length) subs.forEach((s, i) => groups[Math.floor((i * nTp) / subs.length)].push(s));
      else {
        groups[0] = [`Konsep ${b.judul}`];
        groups[1] = [`Penerapan ${b.judul}`];
      }
      const elemenCP = petakanElemen(ctx, b, bi);
      return {
        no: b.no,
        judul: b.judul,
        subBab: b.subBab,
        elemenCP,
        cpTerkait: elemenCP.map((e) => ctx.cp.elemen.find((x) => x.nama === e)?.deskripsi ?? "").filter(Boolean).join(" "),
        bobot: Math.max(1, b.subBab.length),
        profil: profilUntukMapel(ctx.input.mapel, ctx.kerangkaProfil, bi),
        konsepInti: (b.subBab.length ? b.subBab.map((s) => s.judul) : [b.judul]).slice(0, 5),
        kataKunci: tokens([b.judul, ...b.subBab.map((s) => s.judul)].join(" ")).slice(0, 6),
        tp: groups.map((g, i) => ({
          ...rumuskanTP(ctx, g, i, nTp, `${b.judul}-${i}`),
          elemen: elemenCP[i % Math.max(elemenCP.length, 1)] ?? "",
          subBab: g,
        })),
      };
    }),
  };
}

/* ───────────── Konten per bab (Modul, LKPD, Bahan Bacaan, KKTP, Soal) ───────────── */

function isiSintaks(ctx: GenContext, topik: string): string[] {
  return ctx.model.sintaks.map((s) => s.aktivitas.replaceAll("{topik}", topik).replaceAll("{buku}", ctx.buku));
}

const SHUFFLE_KUNCI = ["B", "D", "A", "C", "B", "A", "D", "C"];

function susunPG(benar: string, salah: string[], target: string): { opsi: string[]; kunci: string } {
  const letters = ["A", "B", "C", "D"];
  const pos = letters.indexOf(target);
  const opsi = [...salah.slice(0, 3)];
  opsi.splice(pos, 0, benar);
  return { opsi, kunci: target };
}

export function kontenTemplate(ctx: GenContext, bab: BabRencana, prevJudul: string | null, nomorSoalAwal = 0): KontenBab {
  const kat = kategoriMapel(ctx);
  const topik = lc(bab.judul);
  const subs = bab.subBab.length ? bab.subBab : [{ kode: "A", judul: bab.judul }];
  const buku = ctx.buku;
  const tempat = latar(ctx);
  const sd = ctx.input.jenjang === "SD";
  const tokoh = sd ? ["Dina", "Raka", "Sinta", "Bima"] : ctx.input.jenjang === "SMP" ? ["Nadia", "Fajar", "Laras", "Arif"] : ["Rani", "Dimas", "Putri", "Yoga"];

  const pertanyaanPemantik = [
    `Pernahkah kalian menjumpai hal yang berkaitan dengan ${topik} di ${tempat}? Ceritakan pengalaman kalian!`,
    `Mengapa ${topik} penting untuk dipelajari dan dikuasai?`,
    ...subs.slice(0, 2).map((s) => `Menurut kalian, bagaimana ${lc(s.judul)} dapat dimanfaatkan untuk menyelesaikan masalah di sekitar kita?`),
  ];

  const kegiatanTP = bab.tp.map((tp, i) => {
    const fokus = lc(tp.lingkupMateri || bab.judul);
    return {
      tpKode: tp.kode,
      pendahuluan: [
        "Guru membuka pembelajaran dengan salam, doa, dan memeriksa kehadiran serta kesiapan belajar peserta didik.",
        i === 0 && prevJudul
          ? `Apersepsi: guru mengaitkan materi ${lc(prevJudul)} yang telah dipelajari dengan ${fokus}.`
          : `Apersepsi: guru menanyakan pengalaman peserta didik terkait ${fokus} di ${tempat}.`,
        `Motivasi: guru menyampaikan manfaat mempelajari ${fokus} dan mengajukan pertanyaan pemantik.`,
        `Guru menyampaikan tujuan pembelajaran (${tp.kode}) dan teknik asesmen yang akan digunakan.`,
      ],
      inti: isiSintaks(ctx, fokus),
      penutup: [
        `Peserta didik bersama guru menyimpulkan poin penting ${fokus}.`,
        "Peserta didik melakukan refleksi (apa yang sudah dipahami, apa yang masih sulit) dan mengerjakan asesmen formatif singkat (exit ticket).",
        "Guru memberikan umpan balik serta menyampaikan rencana pembelajaran pertemuan berikutnya.",
        "Pembelajaran ditutup dengan doa dan salam.",
      ],
    };
  });

  const bagian = subs.map((s, i) => {
    const sl = lc(s.judul);
    return {
      subBab: `${s.kode}. ${s.judul}`,
      uraian:
        `${ucFirst(sl)} merupakan bagian dari bab ${topik} yang dibahas pada ${buku}. ` +
        `Pada bagian ini peserta didik mempelajari pengertian, ciri atau komponen utama, serta cara menerapkan ${sl} dalam konteks ${tempat}. ` +
        (i > 0 ? `Materi ini melanjutkan pembahasan ${lc(subs[i - 1].judul)} sehingga keduanya perlu dipahami secara berurutan. ` : "") +
        `Bacalah uraian pada buku pegangan, tandai istilah penting, lalu tuliskan kembali dengan bahasa sendiri.`,
      konsepKunci: [`Pengertian ${sl}`, `Ciri/komponen ${sl}`, `Penerapan ${sl}`],
      contoh: `Contoh kontekstual: ${tokoh[i % tokoh.length]} menemukan situasi yang berkaitan dengan ${sl} di ${tempat}. Ia mengidentifikasi informasi penting, menghubungkannya dengan konsep pada buku, lalu menentukan langkah penyelesaian yang tepat.`,
    };
  });

  const kolomLkpd =
    kat === "kejuruan"
      ? ["No", "Langkah Kerja / Sub-materi", "Standar/SOP", "Hasil Kerja", "Paraf Pembimbing"]
      : kat === "sains"
        ? ["No", "Sub-materi", "Hasil Pengamatan", "Analisis", "Kesimpulan"]
        : ["No", "Sub-materi", "Temuan/Informasi Penting", "Contoh dari Lingkungan Sekitar", "Kesimpulan Kelompok"];

  const kktp = bab.tp.map((tp) => {
    const obj = lc(tp.lingkupMateri || bab.judul);
    const kk = tp.kompetensi || "menjelaskan";
    return {
      tpKode: tp.kode,
      indikator: `Peserta didik ${kk} ${obj}`,
      baruBerkembang: `Belum mampu ${kk} ${obj}; masih memerlukan bimbingan penuh dari guru.`,
      layak: `Mampu ${kk} ${obj} secara sebagian dan masih memerlukan bimbingan.`,
      cakap: `Mampu ${kk} ${obj} dengan benar secara mandiri.`,
      mahir: `Mampu ${kk} ${obj} dengan benar, lengkap, dan dapat mengaitkannya dengan konteks lain atau membantu teman.`,
    };
  });

  // Soal PG: 2 per TP (variasi level C2–C5), kunci jawaban diputar.
  const soalPg: KontenBab["soalPg"] = [];
  bab.tp.forEach((tp, i) => {
    const sl = lc(tp.lingkupMateri || bab.judul);
    const nama = tokoh[i % tokoh.length];
    const k1 = SHUFFLE_KUNCI[(nomorSoalAwal + soalPg.length) % SHUFFLE_KUNCI.length];
    const a = susunPG(
      `Mengidentifikasi informasi penting, menghubungkannya dengan konsep ${sl}, lalu menyelesaikannya secara runtut`,
      ["Langsung menebak jawaban tanpa memahami masalahnya", "Menyalin jawaban teman agar cepat selesai", "Mengabaikan masalah karena tidak sama persis dengan contoh di buku"],
      k1,
    );
    soalPg.push({
      tpKode: tp.kode,
      indikator: `Disajikan situasi kontekstual, peserta didik dapat menentukan langkah yang tepat terkait ${sl}`,
      level: "C3",
      stimulus: `${nama} sedang mempelajari ${sl} dari ${buku}. Ia menemukan sebuah permasalahan di ${tempat} yang berkaitan dengan materi tersebut.`,
      pertanyaan: `Langkah paling tepat yang sebaiknya dilakukan ${nama} untuk menyelesaikan permasalahan tersebut adalah ....`,
      opsi: a.opsi,
      kunci: a.kunci,
      pembahasan: `Penyelesaian masalah yang baik dimulai dengan memahami informasi, mengaitkannya dengan konsep ${sl}, lalu menyelesaikan secara sistematis.`,
    });
    const k2 = SHUFFLE_KUNCI[(nomorSoalAwal + soalPg.length) % SHUFFLE_KUNCI.length];
    const b = susunPG(
      `Kesimpulan kurang dapat dipercaya karena belum didukung bukti dan konsep ${sl} yang benar`,
      ["Kesimpulan pasti benar karena disusun bersama-sama", "Kesimpulan tidak perlu diperiksa karena waktu terbatas", "Kesimpulan benar karena sama dengan pendapat ketua kelompok"],
      k2,
    );
    soalPg.push({
      tpKode: tp.kode,
      indikator: `Disajikan hasil kerja kelompok, peserta didik dapat mengevaluasi kesimpulan tentang ${sl}`,
      level: ctx.fase === "A" || ctx.fase === "B" ? "C3" : "C5",
      stimulus: `Sebuah kelompok menyimpulkan hasil diskusi tentang ${sl} tanpa memeriksa kembali informasi pada buku pegangan maupun data yang mereka kumpulkan.`,
      pertanyaan: "Penilaian yang paling tepat terhadap kesimpulan kelompok tersebut adalah ....",
      opsi: b.opsi,
      kunci: b.kunci,
      pembahasan: "Kesimpulan yang valid harus didukung data/bukti dan sesuai konsep yang benar.",
    });
  });
  if (subs.length >= 2) {
    const s1 = lc(subs[0].judul);
    const s2 = lc(subs[1].judul);
    const k3 = SHUFFLE_KUNCI[(nomorSoalAwal + soalPg.length) % SHUFFLE_KUNCI.length];
    const c = susunPG(
      `Pemahaman ${s1} menjadi dasar untuk mempelajari ${s2}`,
      [`${ucFirst(s1)} dan ${s2} tidak memiliki hubungan sama sekali`, `${ucFirst(s2)} harus dipelajari tanpa memahami ${s1}`, `${ucFirst(s1)} dan ${s2} merupakan materi yang sama persis`],
      k3,
    );
    soalPg.push({
      tpKode: bab.tp[0]?.kode ?? "",
      indikator: `Peserta didik dapat menganalisis keterkaitan antarsub-materi dalam bab ${topik}`,
      level: ctx.fase === "A" ? "C2" : "C4",
      stimulus: `Dalam bab ${topik}, sub-bab ${s1} dipelajari sebelum ${s2}.`,
      pertanyaan: `Hubungan yang paling tepat antara ${s1} dan ${s2} adalah ....`,
      opsi: c.opsi,
      kunci: c.kunci,
      pembahasan: `Urutan materi pada buku disusun bertahap: ${s1} merupakan prasyarat ${s2}.`,
    });
  }

  const soalUraian: KontenBab["soalUraian"] = [
    {
      tpKode: bab.tp[0]?.kode ?? "",
      indikator: `Peserta didik dapat menjelaskan konsep ${lc(subs[0].judul)} disertai contoh`,
      level: "C2",
      stimulus: "",
      pertanyaan: `Jelaskan dengan bahasamu sendiri konsep ${lc(subs[0].judul)} dan berikan satu contoh penerapannya di ${tempat}!`,
      kunci: `Jawaban memuat: (1) pengertian ${lc(subs[0].judul)} sesuai ${buku}; (2) ciri/komponen utama; (3) satu contoh penerapan yang relevan.`,
      pedoman: ["Pengertian benar dan lengkap: 4", "Ciri/komponen tepat: 3", "Contoh relevan dan dijelaskan: 3"],
      skorMaks: 10,
    },
    {
      tpKode: bab.tp[bab.tp.length - 1]?.kode ?? "",
      indikator: `Disajikan masalah kontekstual, peserta didik dapat ${ctx.fase <= "C" ? "menyelesaikan" : "menganalisis dan memberi solusi"} masalah terkait ${topik}`,
      level: ctx.fase === "A" || ctx.fase === "B" ? "C3" : ctx.kejuruan ? "C6" : "C4",
      stimulus: `${tokoh[1]} menghadapi permasalahan di ${tempat} yang berkaitan dengan ${topik}.`,
      pertanyaan: ctx.kejuruan
        ? `Rancanglah langkah kerja (job sheet) untuk menyelesaikan permasalahan tersebut sesuai SOP dan K3LH!`
        : `Analisislah permasalahan tersebut dan tuliskan langkah penyelesaiannya berdasarkan konsep ${topik} yang telah kamu pelajari!`,
      kunci: `Jawaban memuat identifikasi masalah, penerapan konsep ${topik} yang tepat, langkah penyelesaian runtut, dan kesimpulan/solusi yang logis.`,
      pedoman: ["Identifikasi masalah tepat: 2", "Konsep yang digunakan sesuai: 3", "Langkah penyelesaian runtut: 3", "Kesimpulan/solusi logis: 2"],
      skorMaks: 10,
    },
  ];

  return {
    kompetensiAwal: prevJudul
      ? `Peserta didik telah mempelajari ${lc(prevJudul)} dan memiliki pengalaman sehari-hari yang berkaitan dengan ${topik}.`
      : `Peserta didik telah memiliki pengetahuan dasar ${ctx.input.mapel} dari kelas/fase sebelumnya serta pengalaman sehari-hari yang berkaitan dengan ${topik}.`,
    pemahamanBermakna: [
      `Mempelajari ${topik} membantu peserta didik ${MANFAAT[kat]}.`,
      `Konsep ${gabung(subs.slice(0, 3).map((s) => lc(s.judul)))} saling berkaitan dan dapat diterapkan di ${tempat}.`,
    ],
    pertanyaanPemantik,
    sarana: [`Buku pegangan: ${buku}`, `LKPD Bab ${bab.no}: ${bab.judul}`, "Laptop, proyektor, dan media presentasi", ...SARANA[kat]],
    persiapan: [
      `Guru mempelajari Bab ${bab.no} ${bab.judul} pada ${buku} beserta CP dan TP terkait.`,
      "Guru menyiapkan LKPD, bahan bacaan, dan media pembelajaran.",
      "Guru mengelompokkan peserta didik secara heterogen berdasarkan hasil asesmen diagnostik.",
      "Guru menyiapkan instrumen asesmen formatif (lembar observasi dan rubrik).",
      ...(ctx.kejuruan ? ["Guru memastikan peralatan praktik, bahan, dan APD siap serta sesuai standar K3LH."] : []),
    ],
    kegiatanTP,
    diferensiasi: {
      konten: `Materi ${topik} disajikan dalam beragam format: bacaan dari ${buku}, infografis/visual, video penjelasan, dan contoh konkret/alat peraga sesuai gaya belajar.`,
      proses: "Peserta didik yang belum mencapai TP mendapat bimbingan kelompok kecil dan scaffolding langkah demi langkah; yang sudah mahir mendapat tugas tantangan (HOTS) dan berperan sebagai tutor sebaya.",
      produk: "Peserta didik dapat memilih bentuk produk hasil belajar: laporan tertulis, peta konsep, poster/infografis, presentasi, atau video singkat.",
    },
    refleksiGuru: [
      "Apakah tujuan pembelajaran tercapai oleh sebagian besar peserta didik?",
      "Bagian kegiatan mana yang paling efektif dan mana yang perlu diperbaiki?",
      "Apakah strategi diferensiasi sudah memfasilitasi kebutuhan belajar semua peserta didik?",
      "Apa tindak lanjut bagi peserta didik yang belum mencapai TP?",
    ],
    refleksiPesertaDidik: [
      `Apa hal baru yang kamu pelajari tentang ${topik} hari ini?`,
      "Bagian mana yang masih sulit kamu pahami?",
      "Bagaimana kamu akan menerapkan materi ini dalam kehidupan sehari-hari?",
      "Seberapa aktif kamu berpartisipasi dalam kelompok?",
    ],
    bahanBacaan: {
      pengantar: `Bab ${bab.no} membahas ${topik}. Uraian berikut mengikuti urutan sub-bab pada ${buku}: ${gabung(subs.map((s) => lc(s.judul)))}.`,
      bagian,
      rangkuman: subs.map((s) => `${s.judul}: pahami pengertian, ciri/komponen, dan penerapannya.`),
    },
    lkpd: {
      judul: `LKPD Bab ${bab.no}: ${bab.judul}`,
      petunjuk: [
        "Tuliskan nama anggota kelompok dan kelas pada kolom identitas.",
        `Bacalah Bab ${bab.no} ${bab.judul} pada ${buku} dan bahan bacaan yang disediakan.`,
        "Kerjakan langkah kerja secara berurutan dan diskusikan bersama kelompok.",
        "Tuliskan hasil diskusi pada tabel dan jawab pertanyaan diskusi.",
        "Presentasikan hasil kerja kelompok di depan kelas.",
      ],
      alatBahan: [`${buku}`, "Alat tulis", ...SARANA[kat].slice(0, 2)],
      langkahKerja: [
        ...ctx.model.sintaks.slice(0, 4).map((s, i) => `${i + 1}) ${s.tahap}: ${s.aktivitas.replaceAll("{topik}", topik).replaceAll("{buku}", buku)}`),
      ],
      tabel: {
        kolom: kolomLkpd,
        baris: subs.map((s, i) => [String(i + 1), s.judul, ...Array(kolomLkpd.length - 2).fill("")]),
      },
      pertanyaan: [
        ...subs.slice(0, 3).map((s) => `Jelaskan apa yang dimaksud dengan ${lc(s.judul)} berdasarkan hasil diskusi kelompokmu!`),
        `Berikan contoh penerapan ${topik} di ${tempat}!`,
        `Apa kesimpulan kelompokmu tentang ${topik}?`,
      ],
    },
    glosarium: [
      ...subs.slice(0, 4).map((s) => ({
        istilah: s.judul,
        definisi: `Bagian materi bab ${topik} (sub-bab ${s.kode}) yang membahas pengertian, ciri, dan penerapan ${lc(s.judul)}; rujuk definisi resmi pada ${buku}.`,
      })),
      ...bab.kataKunci.slice(0, 2).map((k) => ({ istilah: ucFirst(k), definisi: `Kata kunci pada bab ${topik}; maknanya dikaji pada bahan bacaan dan ${buku}.` })),
    ],
    kktp,
    soalPg,
    soalUraian,
    diagnostik: [
      `Apa yang kamu ketahui tentang ${topik}?`,
      prevJudul ? `Sebutkan hal penting yang kamu ingat dari materi ${lc(prevJudul)}!` : `Sebutkan contoh ${topik} yang pernah kamu temui!`,
    ],
  };
}
