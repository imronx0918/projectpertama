/**
 * Penyusun 6 dokumen (7 bagian data) dari Rancangan + konten per bab.
 * Semua kode TP, judul bab, dan JP diambil dari Rancangan sehingga konsisten lintas dokumen.
 */
import type {
  BabInput, BabRencana, DokATP, DokAsesmen, DokKKTP, DokLampiran, DokModul, DokPromes, DokProta,
  LangkahKegiatan, ModulUnit, Pertemuan, ProtaRow, PromesRow, Rancangan, Semester,
} from "@/lib/types";
import { bulanDariKalender, KODE_JENIS, LABEL_JENIS, ringkasKalender, susunKalender } from "@/lib/kurikulum/kalender";
import { getModel } from "@/lib/kurikulum/model-pembelajaran";
import { labelKerangkaProfil } from "@/lib/kurikulum/profil";
import type { KontenBab } from "./schema";
import { bagiBerbobot, gabung, lc } from "./teks";

const TEKNIK_ASESMEN = "Formatif: observasi, LKPD, unjuk kerja; Sumatif: tes tertulis (PG & uraian)";

/* ───────────── 1. Analisis CP–TP–ATP ───────────── */
export function buildATP(r: Rancangan): DokATP {
  const analisis = r.bab.flatMap((b) =>
    b.tp.map((t) => ({
      elemen: t.elemen || b.elemenCP[0] || "-",
      cp: r.elemenCP.find((e) => e.nama === (t.elemen || b.elemenCP[0]))?.deskripsi ?? b.cpTerkait,
      kompetensi: t.kompetensi,
      lingkupMateri: `Bab ${b.no}: ${b.judul} — ${t.lingkupMateri}`,
      tpKode: t.kode,
      babNo: b.no,
    })),
  );
  let no = 0;
  const atp = r.bab.flatMap((b) =>
    b.tp.map((t) => ({
      no: ++no,
      tpKode: t.kode,
      tujuan: t.rumusan,
      bab: `Bab ${b.no}: ${b.judul}`,
      subBab: b.subBab.map((s) => `${s.kode}. ${s.judul}`).join("; "),
      jp: t.jp,
      profil: t.profil.join("; "),
      asesmen: TEKNIK_ASESMEN,
    })),
  );
  return { capaianUmum: r.capaianUmum, elemen: r.elemenCP, analisis, atp };
}

/* ───────────── 2. Program Tahunan ───────────── */
export function buildProta(r: Rancangan, lain: { bab: BabInput[]; sumber: string } | null): DokProta {
  const id = r.identitas;
  const semIni = id.semester;
  const semLain: Semester = semIni === "Ganjil" ? "Genap" : "Ganjil";
  const kalIni = ringkasKalender(susunKalender(id.tahunPelajaran, semIni, id.kelas));
  const kalLain = ringkasKalender(susunKalender(id.tahunPelajaran, semLain, id.kelas));

  const rowsIni: ProtaRow[] = r.bab.map((b, i) => ({
    semester: semIni,
    no: i + 1,
    materi: `Bab ${b.no}: ${b.judul}`,
    tp: b.tp.map((t) => t.kode).join(", "),
    jp: b.jp,
    keterangan: `${b.pertemuan} pertemuan`,
  }));

  const jpLain = kalLain.efektif * r.jpPerMinggu;
  const rowsLain: ProtaRow[] = [];
  if (lain && lain.bab.length) {
    const pert = bagiBerbobot(lain.bab.map((b) => Math.max(1, b.subBab.length)), Math.floor(jpLain / r.jpPerPertemuan), 2);
    lain.bab.forEach((b, i) =>
      rowsLain.push({
        semester: semLain,
        no: i + 1,
        materi: `Bab ${b.no}: ${b.judul}`,
        tp: "Dirumuskan pada perangkat semester " + semLain,
        jp: pert[i] * r.jpPerPertemuan + (i === lain.bab.length - 1 ? jpLain % r.jpPerPertemuan : 0),
        keterangan: lain.sumber,
      }),
    );
  } else {
    rowsLain.push({ semester: semLain, no: 1, materi: `Materi semester ${semLain} (lengkapi dari daftar isi buku)`, tp: "-", jp: jpLain, keterangan: "Perkiraan" });
  }

  const rows = semIni === "Ganjil" ? [...rowsIni, ...rowsLain] : [...rowsLain, ...rowsIni];
  const sum = (s: Semester) => rows.filter((x) => x.semester === s).reduce((a, x) => a + x.jp, 0);
  const ringkasan = (["Ganjil", "Genap"] as Semester[]).map((s) => {
    const k = s === semIni ? kalIni : kalLain;
    return {
      semester: s,
      mingguTotal: k.total,
      mingguEfektif: k.efektif,
      mingguTidakEfektif: k.tidakEfektif,
      jpEfektif: k.efektif * r.jpPerMinggu,
      jpTerpakai: sum(s),
      keterangan: s === semIni ? "Sesuai rancangan perangkat ini" : "Perkiraan dari daftar isi/katalog",
    };
  });
  return { jpPerMinggu: r.jpPerMinggu, rows, ringkasan };
}

/* ───────────── 3. Program Semester ───────────── */
export function buildPromes(r: Rancangan): DokPromes {
  const id = r.identitas;
  const kalender = susunKalender(id.tahunPelajaran, id.semester, id.kelas);
  const n = kalender.length;
  const kapasitas = kalender.map((w) => (w.jenis === "efektif" ? r.jpPerMinggu : 0));
  const idxCadangan = kalender.findIndex((w) => w.jenis === "cadangan");

  const rows: PromesRow[] = [];
  let no = 0;
  let w = 0;
  for (const b of r.bab) {
    for (const t of b.tp) {
      const sel = Array(n).fill("");
      let sisa = t.jp;
      while (sisa > 0) {
        while (w < n && kapasitas[w] <= 0) w++;
        const target = w < n ? w : idxCadangan >= 0 ? idxCadangan : n - 1;
        const ambil = w < n ? Math.min(kapasitas[w], sisa) : sisa;
        if (w < n) kapasitas[w] -= ambil;
        sel[target] = String((Number(sel[target]) || 0) + ambil);
        sisa -= ambil;
      }
      rows.push({ no: ++no, kode: t.kode, materi: `Bab ${b.no}: ${t.lingkupMateri}`, jp: t.jp, sel, jenis: "tp" });
    }
  }
  const khusus: { jenis: (typeof kalender)[number]["jenis"]; materi: string }[] = [
    { jenis: "mpls", materi: "MPLS / Awal tahun pelajaran" },
    { jenis: "sts", materi: "Asesmen Sumatif Tengah Semester (STS) & jeda tengah semester" },
    { jenis: "sas", materi: id.semester === "Ganjil" ? "Asesmen Sumatif Akhir Semester (SAS)" : "Asesmen Sumatif Akhir Tahun (SAT)" },
    { jenis: "akhir", materi: "Remedial, pengayaan & pembagian rapor / kegiatan akhir" },
    { jenis: "cadangan", materi: "Minggu cadangan" },
    { jenis: "libur", materi: "Libur" },
  ];
  for (const k of khusus) {
    const sel = kalender.map((wk) => (wk.jenis === k.jenis ? KODE_JENIS[k.jenis] : ""));
    if (sel.some(Boolean)) rows.push({ no: ++no, kode: KODE_JENIS[k.jenis], materi: k.materi, jp: 0, sel, jenis: "khusus" });
  }
  const tglLibur = kalender.filter((x) => x.jenis === "libur").map((x) => x.label);
  return {
    semester: id.semester,
    bulan: bulanDariKalender(kalender),
    kalender,
    rows,
    keterangan: [
      `Angka pada sel = jumlah JP per minggu (${r.jpPerMinggu} JP/minggu, ${r.jpPerPertemuan} JP/pertemuan).`,
      "Asesmen sumatif lingkup materi dilaksanakan pada pertemuan terakhir setiap bab.",
      ...Object.entries(KODE_JENIS)
        .filter(([, v]) => v)
        .map(([k, v]) => `${v} = ${LABEL_JENIS[k as keyof typeof LABEL_JENIS]}`),
      ...(tglLibur.includes("Libur Hari Raya Idul Fitri") ? ["Tanggal libur Idul Fitri bersifat perkiraan; sesuaikan dengan kalender pendidikan daerah."] : []),
      "Sesuaikan dengan kalender pendidikan resmi dinas pendidikan setempat.",
    ],
  };
}

/* ───────────── 4. Modul Ajar ───────────── */
function bagiMenit(total: number, n: number): number[] {
  return bagiBerbobot(Array(n).fill(1), total, 1);
}

function langkah(desk: string[], total: number, tahap: (i: number) => string): LangkahKegiatan[] {
  const m = bagiMenit(total, Math.max(desk.length, 1));
  return desk.map((d, i) => ({ tahap: tahap(i), deskripsi: d, menit: m[i] }));
}

export function buildModulUnit(r: Rancangan, b: BabRencana, k: KontenBab): ModulUnit {
  const model = getModel(r.model);
  const jpp = r.jpPerPertemuan;
  const pertemuan: Pertemuan[] = [];
  const totalP = b.tp.reduce((a, t) => a + Math.max(1, Math.round(t.jp / jpp)), 0);
  const subs = b.subBab.length ? b.subBab : [{ kode: "-", judul: b.judul }];
  let ke = 0;

  b.tp.forEach((tp, ti) => {
    const n = Math.max(1, Math.round(tp.jp / jpp));
    const subTP = (tp.subBab ?? []).map((j) => subs.find((s) => s.judul.toLowerCase() === j.toLowerCase())).filter((x): x is (typeof subs)[number] => !!x);
    const jps = bagiBerbobot(Array(n).fill(1), tp.jp, 1);
    const kg = k.kegiatanTP.find((x) => x.tpKode === tp.kode) ?? k.kegiatanTP[ti] ?? k.kegiatanTP[0];
    for (let j = 0; j < n; j++) {
      const sumatif = totalP >= 2 && ti === b.tp.length - 1 && j === n - 1;
      const menit = jps[j] * r.menitPerJp;
      const pend = Math.max(10, Math.round(menit * 0.12));
      const pen = Math.max(10, Math.round(menit * 0.1));
      const inti = Math.max(menit - pend - pen, 10);
      const nMateri = ti === b.tp.length - 1 && totalP >= 2 ? n - 1 : n;
      const sub = subTP.length
        ? subTP[Math.min(subTP.length - 1, Math.floor((j * subTP.length) / Math.max(nMateri, 1)))]
        : subs[Math.min(subs.length - 1, Math.floor((ke * subs.length) / Math.max(totalP - 1, 1)))];
      ke++;
      if (sumatif) {
        pertemuan.push({
          ke,
          tpKode: tp.kode,
          subBab: `Asesmen sumatif lingkup materi Bab ${b.no}`,
          jp: jps[j],
          pendahuluan: langkah(
            ["Salam, doa, presensi, dan pengondisian kelas.", `Guru menyampaikan tujuan, kisi-kisi singkat, dan tata tertib asesmen sumatif Bab ${b.no}.`],
            pend,
            () => "Pendahuluan",
          ),
          inti: [
            { tahap: "Pelaksanaan Asesmen Sumatif", deskripsi: `Peserta didik mengerjakan soal sumatif lingkup materi ${b.judul} (pilihan ganda dan uraian) secara mandiri dan jujur.`, menit: Math.round(inti * 0.8) },
            { tahap: "Umpan Balik", deskripsi: "Guru membahas soal-soal kunci dan memberikan umpan balik umum.", menit: inti - Math.round(inti * 0.8) },
          ],
          penutup: langkah(["Refleksi pelaksanaan asesmen.", "Guru menginformasikan jadwal remedial/pengayaan dan materi bab berikutnya; doa penutup."], pen, () => "Penutup"),
        });
        continue;
      }
      const pendDesk = [...(kg?.pendahuluan ?? [])];
      if (j > 0 && pendDesk.length > 1) pendDesk[1] = `Apersepsi: guru mengulas hasil belajar pertemuan sebelumnya dan mengaitkannya dengan ${lc(sub.judul)}.`;
      const intiDesk = kg?.inti?.length ? kg.inti : model.sintaks.map((s) => s.aktivitas);
      const bobot = model.sintaks.map((s) => s.bobot);
      const mInti = bagiBerbobot(intiDesk.map((_, i) => bobot[i] ?? 1 / intiDesk.length), inti, 2);
      pertemuan.push({
        ke,
        tpKode: tp.kode,
        subBab: `${sub.kode !== "-" ? sub.kode + ". " : ""}${sub.judul}`,
        jp: jps[j],
        pendahuluan: langkah(pendDesk, pend, () => "Pendahuluan"),
        inti: intiDesk.map((d, i) => ({ tahap: model.sintaks[i]?.tahap ?? `Langkah ${i + 1}`, deskripsi: d, menit: mInti[i] })),
        penutup: langkah(kg?.penutup ?? [], pen, () => "Penutup"),
      });
    }
  });

  const id = r.identitas;
  return {
    babNo: b.no,
    judul: b.judul,
    alokasi: `${b.jp} JP (${pertemuan.length} pertemuan × ${jpp} JP @ ${r.menitPerJp} menit)`,
    kompetensiAwal: k.kompetensiAwal,
    profil: b.profil,
    saranaPrasarana: k.sarana,
    targetPesertaDidik: `Peserta didik reguler/tipikal Kelas ${id.kelasRomawi} ${id.jenjang}${id.konsentrasi ? " " + id.konsentrasi : ""}; peserta didik yang mengalami kesulitan belajar (diberi pendampingan) dan peserta didik dengan pencapaian tinggi (diberi pengayaan).`,
    modelPembelajaran: `${r.modelNama} — ${r.pendekatan}`,
    modaPembelajaran: "Tatap muka",
    tujuan: b.tp.map((t) => `${t.kode}: ${t.rumusan}`),
    pemahamanBermakna: k.pemahamanBermakna,
    pertanyaanPemantik: k.pertanyaanPemantik,
    persiapan: k.persiapan,
    pertemuan,
    diferensiasi: k.diferensiasi,
    refleksiGuru: k.refleksiGuru,
    refleksiPesertaDidik: k.refleksiPesertaDidik,
  };
}

export function buildModul(r: Rancangan, konten: KontenBab[]): DokModul {
  return { units: r.bab.map((b, i) => buildModulUnit(r, b, konten[i])) };
}

/* ───────────── 5. KKTP ───────────── */
export function buildKKTP(r: Rancangan, konten: KontenBab[]): DokKKTP {
  const kriteria = r.bab.flatMap((b, bi) =>
    b.tp.map((t, ti) => {
      const k = konten[bi]?.kktp.find((x) => x.tpKode === t.kode) ?? konten[bi]?.kktp[ti];
      const obj = lc(t.lingkupMateri);
      return {
        tpKode: t.kode,
        tujuan: t.rumusan,
        indikator: k?.indikator || `Peserta didik ${t.kompetensi} ${obj}`,
        rubrik: {
          baruBerkembang: k?.baruBerkembang || `Belum mampu ${t.kompetensi} ${obj}.`,
          layak: k?.layak || `Mampu ${t.kompetensi} ${obj} dengan bimbingan.`,
          cakap: k?.cakap || `Mampu ${t.kompetensi} ${obj} secara mandiri.`,
          mahir: k?.mahir || `Mampu ${t.kompetensi} ${obj} secara mandiri dan mengembangkannya.`,
        },
        deskripsi: {
          tercapai: `Peserta didik menunjukkan kemampuan ${t.kompetensi} ${obj} dengan benar secara mandiri (minimal level Cakap).`,
          belumTercapai: `Peserta didik belum menunjukkan kemampuan ${t.kompetensi} ${obj} secara mandiri dan memerlukan pendampingan.`,
        },
      };
    }),
  );
  return {
    mode: r.modeKktp,
    interval: [
      { label: "Baru Berkembang", rentang: "0 – 40", tindakLanjut: "Belum mencapai; remedial di seluruh bagian TP" },
      { label: "Layak", rentang: "41 – 65", tindakLanjut: "Belum mencapai; remedial di bagian yang diperlukan" },
      { label: "Cakap", rentang: "66 – 85", tindakLanjut: "Sudah mencapai; tidak perlu remedial" },
      { label: "Mahir", rentang: "86 – 100", tindakLanjut: "Sudah mencapai; perlu pengayaan atau tantangan lebih" },
    ],
    kriteria,
    tindakLanjut: {
      remedial: [
        "Pembelajaran ulang dengan pendekatan/media berbeda untuk bagian TP yang belum tercapai.",
        "Bimbingan perorangan atau kelompok kecil serta tutor sebaya.",
        "Penugasan terstruktur dan asesmen ulang dengan soal setara.",
      ],
      pengayaan: [
        "Tugas tantangan berbasis HOTS/proyek mini yang mengembangkan materi.",
        "Peran sebagai tutor sebaya bagi teman yang memerlukan bantuan.",
        "Bacaan/eksplorasi lanjutan dari sumber lain yang relevan.",
      ],
    },
  };
}

/* ───────────── 6. Lampiran (LKPD, Bahan Bacaan, Glosarium, Daftar Pustaka) ───────────── */
export function daftarPustaka(r: Rancangan): string[] {
  const id = r.identitas;
  const buku = id.judulBuku.trim();
  return [
    ...(buku ? [`${buku}. Buku pegangan ${id.mapel} Kelas ${id.kelasRomawi} ${id.jenjang}${id.konsentrasi ? " " + id.konsentrasi : ""} yang digunakan guru.`] : []),
    "Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. (2024). Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi Nomor 12 Tahun 2024 tentang Kurikulum pada Pendidikan Anak Usia Dini, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah. Jakarta: Kemendikbudristek.",
    "Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Keputusan Kepala BSKAP Nomor 032/H/KR/2024 tentang Capaian Pembelajaran pada PAUD, Jenjang Pendidikan Dasar, dan Jenjang Pendidikan Menengah pada Kurikulum Merdeka. Jakarta: Kemendikbudristek.",
    "Badan Standar, Kurikulum, dan Asesmen Pendidikan. (2024). Panduan Pembelajaran dan Asesmen Pendidikan Anak Usia Dini, Pendidikan Dasar, dan Menengah (Edisi Revisi). Jakarta: Kemendikbudristek/Kemendikdasmen.",
  ];
}

const RUBRIK_LKPD = (kejuruan: boolean) =>
  kejuruan
    ? [
        { aspek: "Ketepatan prosedur/SOP", skor4: "Seluruh langkah sesuai SOP", skor3: "Sebagian besar langkah sesuai SOP", skor2: "Sebagian kecil sesuai SOP", skor1: "Tidak sesuai SOP" },
        { aspek: "Penerapan K3LH", skor4: "Menerapkan K3LH secara konsisten", skor3: "Menerapkan K3LH dengan sedikit pengingat", skor2: "Sering perlu diingatkan", skor1: "Mengabaikan K3LH" },
        { aspek: "Hasil kerja", skor4: "Memenuhi standar industri", skor3: "Hampir memenuhi standar", skor2: "Perlu banyak perbaikan", skor1: "Tidak memenuhi standar" },
        { aspek: "Kerja sama & tanggung jawab", skor4: "Sangat aktif dan bertanggung jawab", skor3: "Aktif", skor2: "Kurang aktif", skor1: "Tidak berkontribusi" },
      ]
    : [
        { aspek: "Ketepatan konsep", skor4: "Seluruh jawaban tepat dan lengkap", skor3: "Sebagian besar tepat", skor2: "Sebagian kecil tepat", skor1: "Belum tepat" },
        { aspek: "Kelengkapan tabel & jawaban", skor4: "Lengkap dan rapi", skor3: "Hampir lengkap", skor2: "Kurang lengkap", skor1: "Tidak lengkap" },
        { aspek: "Kerja sama kelompok", skor4: "Semua anggota aktif berkontribusi", skor3: "Sebagian besar aktif", skor2: "Hanya beberapa yang aktif", skor1: "Tidak bekerja sama" },
        { aspek: "Presentasi/komunikasi", skor4: "Jelas, runtut, dan percaya diri", skor3: "Jelas dan runtut", skor2: "Kurang jelas", skor1: "Tidak jelas" },
      ];

export function buildLampiran(r: Rancangan, konten: KontenBab[], kejuruan: boolean): DokLampiran {
  const lkpd = r.bab.map((b, i) => ({
    babNo: b.no,
    judul: konten[i].lkpd.judul || `LKPD Bab ${b.no}: ${b.judul}`,
    tpKode: b.tp.map((t) => t.kode).join(", "),
    petunjuk: konten[i].lkpd.petunjuk,
    alatBahan: konten[i].lkpd.alatBahan,
    langkahKerja: konten[i].lkpd.langkahKerja,
    tabel: konten[i].lkpd.tabel,
    pertanyaan: konten[i].lkpd.pertanyaan,
    rubrik: RUBRIK_LKPD(kejuruan),
  }));
  const bahanBacaan = r.bab.map((b, i) => ({
    babNo: b.no,
    judul: `Bab ${b.no}: ${b.judul}`,
    pengantar: konten[i].bahanBacaan.pengantar,
    bagian: konten[i].bahanBacaan.bagian,
    rangkuman: konten[i].bahanBacaan.rangkuman,
  }));
  const seen = new Set<string>();
  const glosarium = konten
    .flatMap((k) => k.glosarium)
    .filter((g) => g.istilah && !seen.has(g.istilah.toLowerCase()) && seen.add(g.istilah.toLowerCase()))
    .sort((a, b) => a.istilah.localeCompare(b.istilah, "id"));
  return { lkpd, bahanBacaan, glosarium, daftarPustaka: daftarPustaka(r) };
}

/* ───────────── 7. Asesmen ───────────── */
export function buildAsesmen(r: Rancangan, konten: KontenBab[], kejuruan: boolean, batas?: { pg?: number; uraian?: number }): DokAsesmen {
  const id = r.identitas;
  const pgAll = r.bab.flatMap((b, i) => konten[i].soalPg.map((s) => ({ ...s, babNo: b.no })));
  const urAll = r.bab.flatMap((b, i) => konten[i].soalUraian.map((s) => ({ ...s, babNo: b.no })));
  const pick = <T,>(arr: T[], n?: number) => (n && n > 0 && arr.length > n ? pilihMerata(arr, n) : arr);
  const pg = pick(pgAll, batas?.pg).map((s, i) => ({ ...s, no: i + 1 }));
  const uraian = pick(urAll, batas?.uraian).map((s, i) => ({ ...s, no: pg.length + i + 1 }));
  const materiBab = (no: number) => r.bab.find((b) => b.no === no)?.judul ?? "";

  const profilUnik = [...new Set(r.bab.flatMap((b) => b.profil))];
  const formatifObservasi = [
    ...profilUnik.map((p) => ({ aspek: p, indikator: `Menunjukkan perilaku ${lc(p)} selama kegiatan pembelajaran.` })),
    { aspek: "Keaktifan", indikator: "Aktif bertanya, menjawab, dan menyampaikan pendapat dalam diskusi." },
    { aspek: "Tanggung jawab", indikator: "Menyelesaikan tugas LKPD tepat waktu." },
  ];
  const unjukKerja = RUBRIK_LKPD(kejuruan);

  return {
    diagnostikKognitif: konten
      .flatMap((k) => k.diagnostik.slice(0, 2))
      .slice(0, 8)
      .map((q, i) => ({ no: i + 1, pertanyaan: q, tujuan: "Mengetahui pengetahuan awal/prasyarat peserta didik" })),
    diagnostikNonKognitif: [
      { no: 1, pertanyaan: `Bagaimana perasaanmu ketika belajar ${id.mapel}?`, aspek: "Kondisi sosial-emosional" },
      { no: 2, pertanyaan: "Kamu lebih mudah memahami materi melalui gambar/video, mendengarkan penjelasan, atau praktik langsung?", aspek: "Gaya/preferensi belajar" },
      { no: 3, pertanyaan: `Apa yang paling kamu sukai dan kurang kamu sukai dari pelajaran ${id.mapel}?`, aspek: "Minat belajar" },
      { no: 4, pertanyaan: "Apakah di rumah tersedia tempat dan sarana belajar (buku, gawai, internet)?", aspek: "Lingkungan belajar" },
      { no: 5, pertanyaan: "Siapa yang biasanya membantumu ketika mengalami kesulitan belajar?", aspek: "Dukungan belajar" },
      ...(kejuruan ? [{ no: 6, pertanyaan: `Apa cita-citamu setelah lulus di bidang ${id.konsentrasi || "keahlianmu"}?`, aspek: "Minat karier" }] : []),
    ],
    tindakLanjutDiagnostik: [
      "Peserta didik dikelompokkan berdasarkan kesiapan belajar (belum siap, cukup siap, sangat siap).",
      "Peserta didik yang belum menguasai prasyarat mendapat pendampingan/materi jembatan sebelum masuk bab baru.",
      "Hasil asesmen non-kognitif digunakan untuk menentukan strategi diferensiasi konten, proses, dan produk.",
    ],
    formatifObservasi,
    formatifUnjukKerja: unjukKerja,
    kisiKisi: [
      ...pg.map((s) => ({ no: s.no, jenis: "PG" as const, tpKode: s.tpKode, materi: materiBab(s.babNo), indikator: s.indikator, level: s.level })),
      ...uraian.map((s) => ({ no: s.no, jenis: "Uraian" as const, tpKode: s.tpKode, materi: materiBab(s.babNo), indikator: s.indikator, level: s.level })),
    ],
    pg,
    uraian,
    pedomanPenskoran: [
      `Pilihan ganda: skor 1 untuk setiap jawaban benar, 0 untuk salah (skor maksimal ${pg.length}).`,
      `Uraian: diskor sesuai pedoman tiap soal (skor maksimal ${uraian.reduce((a, s) => a + s.skorMaks, 0)}).`,
      "Nilai akhir = (skor PG + skor uraian) / (skor maksimal total) × 100.",
      "Interpretasi nilai mengacu pada interval KKTP (Baru Berkembang, Layak, Cakap, Mahir).",
    ],
  };
}

function pilihMerata<T>(arr: T[], n: number): T[] {
  if (n >= arr.length) return arr;
  const step = arr.length / n;
  return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step)]);
}

export function labelProfil(r: Rancangan): string {
  return labelKerangkaProfil(r.kerangkaProfil);
}

export { gabung };
