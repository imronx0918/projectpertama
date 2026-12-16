"use client";
import { withBase } from "@/lib/base-path";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookMarked, ChevronDown, ClipboardList, Library, ListTree, Lock, Sparkles, Wand2, History, ArrowRight, Info,
} from "lucide-react";
import type { Jenjang, JenisNomor, ProgressEvent, Semester, ModeKKTP, KerangkaProfil } from "@/lib/types";
import { JENJANG_LIST, faseDariKelas, kelasUntukJenjang } from "@/lib/kurikulum/fase";
import { parseDaftarIsi } from "@/lib/daftar-isi/parser";
import { cn } from "@/lib/cn";
import { ProgressPanel, type StepState } from "./ProgressPanel";

interface Initial {
  namaGuru: string;
  nipGuru: string;
  jenisNomor: JenisNomor;
  jenjang: Jenjang;
  tahunPelajaran: string;
  semester: Semester;
}
interface RefData {
  mapel: { nama: string; kelompok: string; jpPerMinggu: number }[];
  konsentrasi: { kode: string; nama: string; programKeahlian: string }[];
  model: { key: string; nama: string; ringkas: string }[];
  modelOtomatis: string | null;
}
interface Tersimpan {
  id: string;
  judulBuku: string;
  daftarIsi: string;
  dipakai: number;
  dibuatOleh: string;
}

const LS_KEY = "sapp:form:v1";
const CONTOH = `Bab 1: Bilangan Bulat
A. Mengenal Bilangan Bulat
B. Operasi Penjumlahan dan Pengurangan
Bab 2: Bilangan Rasional / A. Pecahan / B. Desimal`;

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init);
  const j = await r.json();
  if (!j.ok) throw new Error(j.error ?? "Gagal memuat");
  return j.data as T;
}

export function PerangkatForm({
  initial, namaSekolah, engine, recent,
}: {
  initial: Initial;
  namaSekolah: string;
  engine: string;
  recent: { id: string; judul: string; sub: string; status: string; updatedAt: string }[];
}) {
  const router = useRouter();
  const [namaGuru, setNamaGuru] = useState(initial.namaGuru);
  const [nipGuru, setNipGuru] = useState(initial.nipGuru);
  const [jenisNomor, setJenisNomor] = useState<JenisNomor>(initial.jenisNomor || "NIP");
  const [jenjang, setJenjang] = useState<Jenjang>(initial.jenjang);
  const [kelas, setKelas] = useState<number>(kelasUntukJenjang(initial.jenjang)[0]);
  const [mapel, setMapel] = useState("");
  const [konsentrasi, setKonsentrasi] = useState("");
  const [konsManual, setKonsManual] = useState(false);
  const [semester, setSemester] = useState<Semester>(initial.semester);
  const [tahunPelajaran, setTahunPelajaran] = useState(initial.tahunPelajaran);
  const [judulBuku, setJudulBuku] = useState("");
  const [daftarIsi, setDaftarIsi] = useState("");
  const [lanjutan, setLanjutan] = useState(false);
  const [model, setModel] = useState("auto");
  const [modeKktp, setModeKktp] = useState<ModeKKTP>("rubrik");
  const [kerangka, setKerangka] = useState<KerangkaProfil>("p3");
  const [jpMinggu, setJpMinggu] = useState("");
  const [jpPertemuan, setJpPertemuan] = useState("");
  const [jumlahPg, setJumlahPg] = useState("");
  const [jumlahUraian, setJumlahUraian] = useState("");
  const [catatan, setCatatan] = useState("");

  const [ref, setRef] = useState<RefData | null>(null);
  const [tersimpan, setTersimpan] = useState<Tersimpan[]>([]);
  const [otoLoading, setOtoLoading] = useState(false);
  const [otoInfo, setOtoInfo] = useState<string | null>(null);
  const [steps, setSteps] = useState<StepState[] | null>(null);
  const [runEngine, setRunEngine] = useState(engine);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const loaded = useRef(false);

  const fase = faseDariKelas(kelas);
  const parsed = useMemo(() => parseDaftarIsi(daftarIsi), [daftarIsi]);
  const jumlahSub = parsed.reduce((a, b) => a + b.subBab.length, 0);
  const mapelInfo = ref?.mapel.find((m) => m.nama.toLowerCase() === mapel.trim().toLowerCase());
  const kejuruan = jenjang === "SMK" && /dasar|konsentrasi|kreatif|kejuruan/i.test(mapel);
  const modelAuto = ref?.model.find((m) => m.key === ref.modelOtomatis);

  // Pulihkan pilihan terakhir (bukan identitas — identitas dari profil server).
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY) ?? "null");
      if (s && kelasUntukJenjang(s.jenjang).includes(s.kelas)) {
        setJenjang(s.jenjang);
        setKelas(s.kelas);
        setMapel(s.mapel ?? "");
        setKonsentrasi(s.konsentrasi ?? "");
        setJudulBuku(s.judulBuku ?? "");
      }
    } catch {
      /* abaikan */
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    localStorage.setItem(LS_KEY, JSON.stringify({ jenjang, kelas, mapel, konsentrasi, judulBuku }));
  }, [jenjang, kelas, mapel, konsentrasi, judulBuku]);

  useEffect(() => {
    const q = new URLSearchParams({ jenjang, kelas: String(kelas), mapel });
    const t = setTimeout(() => api<RefData>(withBase(`/api/v1/referensi?${q}`)).then(setRef).catch(() => {}), mapel ? 250 : 0);
    return () => clearTimeout(t);
  }, [jenjang, kelas, mapel]);

  useEffect(() => {
    setTersimpan([]);
    if (mapel.trim().length < 2) return;
    const q = new URLSearchParams({ jenjang, kelas: String(kelas), mapel, semester, konsentrasi });
    const t = setTimeout(() => api<Tersimpan[]>(withBase(`/api/v1/daftar-isi?${q}`)).then(setTersimpan).catch(() => {}), 350);
    return () => clearTimeout(t);
  }, [jenjang, kelas, mapel, semester, konsentrasi]);

  function pilihJenjang(j: Jenjang) {
    setJenjang(j);
    setKelas(kelasUntukJenjang(j)[0]);
    setMapel("");
    setKonsentrasi("");
    setKonsManual(false);
  }

  async function isiOtomatis() {
    if (mapel.trim().length < 2) {
      setOtoInfo("Pilih mata pelajaran terlebih dahulu.");
      return;
    }
    setOtoLoading(true);
    setOtoInfo(null);
    try {
      const q = new URLSearchParams({ jenjang, kelas: String(kelas), mapel, semester, konsentrasi });
      const r = await api<{ sumber: string; judulBuku: string; daftarIsi: string }>(withBase(`/api/v1/daftar-isi/otomatis?${q}`));
      setDaftarIsi(r.daftarIsi);
      // Judul katalog bukan buku sungguhan → jangan diisikan ke Judul Buku (masuk Daftar Pustaka).
      setOtoInfo(r.sumber === "katalog" ? "Diisi dari katalog referensi umum — silakan sesuaikan dengan buku Anda." : "Katalog belum tersedia untuk kombinasi ini — daftar isi disusun dari elemen CP.");
    } catch (e) {
      setOtoInfo((e as Error).message);
    } finally {
      setOtoLoading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const num = (s: string) => (s.trim() ? Number(s) : undefined);
    const payload = {
      namaGuru, nipGuru, jenisNomor, jenjang, kelas, mapel: mapel.trim(), konsentrasi: jenjang === "SMK" ? konsentrasi.trim() : "",
      semester, tahunPelajaran, judulBuku: judulBuku.trim(), daftarIsi,
      opsi: {
        modelPembelajaran: model, modeKktp, kerangkaProfil: kerangka,
        jpPerMinggu: num(jpMinggu), jpPerPertemuan: num(jpPertemuan), jumlahPg: num(jumlahPg), jumlahUraian: num(jumlahUraian),
        catatan: catatan.trim() || undefined,
      },
    };
    try {
      const res = await fetch(withBase("/api/v1/perangkat?stream=1"), {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/x-ndjson" },
        body: JSON.stringify(payload),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(j.error ?? "Gagal memulai");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let doneId: string | null = null;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i: number;
        while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i).trim();
          buf = buf.slice(i + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as ProgressEvent;
          if (ev.type === "start") {
            setRunEngine(ev.engine);
            setSteps(ev.steps.map((s) => ({ ...s, status: "pending" })));
          } else if (ev.type === "step") {
            setSteps((prev) => prev?.map((s) => (s.key === ev.key ? { ...s, status: ev.status, message: ev.message ?? s.message } : s)) ?? prev);
          } else if (ev.type === "done") {
            doneId = ev.id;
          } else if (ev.type === "error") {
            throw new Error(ev.message);
          }
        }
      }
      if (!doneId) throw new Error("Proses terhenti sebelum selesai. Coba lagi.");
      router.push(`/perangkat/${doneId}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (steps) {
    return (
      <div className="mx-auto max-w-2xl">
        <ProgressPanel steps={steps} engine={runEngine} error={error} />
        {error && (
          <button className="btn-secondary mt-4" onClick={() => { setSteps(null); setBusy(false); }}>
            Kembali ke formulir
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={submit} className="space-y-6 lg:col-span-8" noValidate>
        <div className="animate-fade-up">
          <p className="text-sm font-semibold text-accent">Kurikulum Merdeka · Permendikbudristek 12/2024</p>
          <h1 className="mt-1 font-display text-[32px] font-semibold leading-tight sm:text-4xl">Buat perangkat pembelajaran dari daftar isi buku Anda</h1>
          <p className="mt-2 max-w-[62ch] text-muted">
            Isi identitas kelas, tempel daftar isi buku pegangan, lalu satu klik menghasilkan CP-TP-ATP, Prota, Promes, Modul Ajar, KKTP, dan Asesmen yang saling selaras.
          </p>
        </div>

        {/* 1. Identitas */}
        <section className="card p-5 sm:p-6">
          <SectionTitle no={1} title="Identitas Guru & Kelas" icon={<ClipboardList className="h-4 w-4" />} />
          <div className="mt-4 grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label className="label" htmlFor="namaGuru">Nama lengkap guru (beserta gelar)</label>
              <input id="namaGuru" className="input" value={namaGuru} onChange={(e) => setNamaGuru(e.target.value)} placeholder="Contoh: Siti Aminah, S.Pd." required autoComplete="name" />
            </div>
            <div className="sm:col-span-5">
              <label className="label" htmlFor="nip">NIP / NIY <span className="font-normal text-muted">(opsional)</span></label>
              <div className="flex gap-2">
                <select aria-label="Jenis nomor" className="input w-[92px] shrink-0 px-2" value={jenisNomor} onChange={(e) => setJenisNomor(e.target.value as JenisNomor)}>
                  <option value="NIP">NIP</option>
                  <option value="NIY">NIY</option>
                  <option value="NUPTK">NUPTK</option>
                  <option value="-">—</option>
                </select>
                <input id="nip" className="input tabular-nums" inputMode="numeric" value={nipGuru} onChange={(e) => setNipGuru(e.target.value)} placeholder="1980xxxxxxxx" />
              </div>
            </div>
            <p className="hint -mt-2 sm:col-span-12">Tersimpan di profil lokal — tidak perlu diketik ulang pada pembuatan berikutnya.</p>

            <div className="sm:col-span-12">
              <span className="label">Jenjang</span>
              <div className="seg" role="group" aria-label="Jenjang">
                {JENJANG_LIST.map((j) => (
                  <button key={j.value} type="button" aria-pressed={jenjang === j.value} onClick={() => pilihJenjang(j.value)}>
                    {j.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-12">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <span className="label">Kelas</span>
                <span className="mb-1.5 inline-flex items-center gap-1.5 rounded bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent" title="Fase dikunci otomatis sesuai kelas">
                  <Lock className="h-3 w-3" /> Fase {fase}
                </span>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Kelas">
                {kelasUntukJenjang(jenjang).map((k) => (
                  <button key={k} type="button" className={cn("chip min-w-[72px] justify-center", kelas === k && "chip-on")} aria-pressed={kelas === k} onClick={() => setKelas(k)}>
                    Kelas {k}
                  </button>
                ))}
              </div>
            </div>

            {jenjang === "SMK" && (
              <div className="sm:col-span-12">
                <label className="label" htmlFor="kons">Program / Konsentrasi Keahlian</label>
                {!konsManual ? (
                  <select
                    id="kons"
                    className="input"
                    value={konsentrasi}
                    onChange={(e) => {
                      if (e.target.value === "__manual") {
                        setKonsManual(true);
                        setKonsentrasi("");
                      } else setKonsentrasi(e.target.value);
                    }}
                  >
                    <option value="">— Pilih konsentrasi keahlian —</option>
                    {ref?.konsentrasi.map((k) => (
                      <option key={k.kode} value={k.kode}>
                        {k.nama} — {k.programKeahlian}
                      </option>
                    ))}
                    <option value="__manual">Lainnya (ketik manual)…</option>
                  </select>
                ) : (
                  <div className="flex gap-2">
                    <input id="kons" className="input" value={konsentrasi} onChange={(e) => setKonsentrasi(e.target.value)} placeholder="Contoh: Teknik Pengelasan" autoFocus />
                    <button type="button" className="btn-secondary shrink-0" onClick={() => setKonsManual(false)}>Daftar</button>
                  </div>
                )}
              </div>
            )}

            <div className="sm:col-span-7">
              <label className="label" htmlFor="mapel">Mata pelajaran</label>
              <input
                id="mapel"
                className="input"
                list="mapel-list"
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
                placeholder="Ketik atau pilih: Matematika, IPAS, Dasar-Dasar Program Keahlian…"
                autoComplete="off"
                required
              />
              <datalist id="mapel-list">
                {ref?.mapel.map((m) => (
                  <option key={m.nama} value={m.nama}>{m.kelompok}</option>
                ))}
              </datalist>
              <p className="hint mt-1">
                {mapelInfo ? `${mapelInfo.kelompok} · ${mapelInfo.jpPerMinggu} JP/minggu (struktur kurikulum)` : "Boleh diketik bebas untuk muatan lokal/mapel khusus sekolah."}
              </p>
            </div>
            <div className="sm:col-span-5">
              <span className="label">Semester</span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="seg" role="group" aria-label="Semester">
                  {(["Ganjil", "Genap"] as Semester[]).map((s) => (
                    <button key={s} type="button" aria-pressed={semester === s} onClick={() => setSemester(s)}>{s}</button>
                  ))}
                </div>
                <input aria-label="Tahun pelajaran" className="input w-[118px] tabular-nums" value={tahunPelajaran} onChange={(e) => setTahunPelajaran(e.target.value)} placeholder="2026/2027" />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Buku & daftar isi */}
        <section className="card p-5 sm:p-6">
          <SectionTitle no={2} title="Referensi Buku & Daftar Isi" icon={<BookMarked className="h-4 w-4" />} />
          <div className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="buku">Judul buku / penerbit <span className="font-normal text-muted">(opsional)</span></label>
              <input id="buku" className="input" value={judulBuku} onChange={(e) => setJudulBuku(e.target.value)} placeholder="Buku Paket Kemendikbudristek, Erlangga, Yudhistira, Modul Ajar Internal Sekolah…" />
              <p className="hint mt-1">Istilah buku dipakai AI dan otomatis dicantumkan di Daftar Pustaka.</p>
            </div>

            {tersimpan.length > 0 && (
              <div className="rounded border border-accent/30 bg-accent-soft/50 p-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-accent">
                  <Library className="h-4 w-4" /> Daftar isi tersimpan untuk {mapel} Kelas {kelas} · {semester}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {tersimpan.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <button
                        type="button"
                        className="btn-secondary px-2.5 py-1 text-xs"
                        onClick={() => {
                          setDaftarIsi(t.daftarIsi);
                          if (t.judulBuku && !judulBuku) setJudulBuku(t.judulBuku);
                        }}
                      >
                        Pakai
                      </button>
                      <span className="font-medium">{t.judulBuku || "Tanpa judul buku"}</span>
                      <span className="text-muted">· {parseDaftarIsi(t.daftarIsi).length} bab · dipakai {t.dipakai}× {t.dibuatOleh && `· oleh ${t.dibuatOleh}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="label mb-0" htmlFor="daftarIsi">Daftar isi (Bab & Sub-bab)</label>
                <button type="button" className="btn-secondary px-2.5 py-1.5 text-xs" onClick={isiOtomatis} disabled={otoLoading}>
                  <Wand2 className="h-3.5 w-3.5" /> {otoLoading ? "Mengisi…" : "Isi Otomatis dari Referensi Buku Umum"}
                </button>
              </div>
              <textarea
                id="daftarIsi"
                className="input min-h-[200px] font-mono text-[13px] leading-relaxed"
                value={daftarIsi}
                onChange={(e) => setDaftarIsi(e.target.value)}
                placeholder={`Ketik atau tempel daftar isi buku, format bebas. Contoh:\n${CONTOH}`}
                spellCheck={false}
              />
              {otoInfo && <p className="hint mt-1 text-accent">{otoInfo}</p>}
              <div className="mt-2 flex flex-wrap items-start gap-2 text-xs text-muted">
                {parsed.length ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink"><ListTree className="h-3.5 w-3.5" /> {parsed.length} bab · {jumlahSub} sub-bab terbaca:</span>
                    {parsed.slice(0, 6).map((b) => (
                      <span key={b.no + b.judul} className="rounded bg-sunken px-1.5 py-0.5">Bab {b.no}: {b.judul}</span>
                    ))}
                    {parsed.length > 6 && <span>+{parsed.length - 6} lagi</span>}
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1"><Info className="h-3.5 w-3.5" /> Boleh dikosongkan — bab disusun otomatis sesuai CP Fase {fase}. Daftar isi yang Anda isi tersimpan untuk dipakai ulang guru lain.</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Opsi lanjutan */}
        <section className="card">
          <button type="button" className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6" aria-expanded={lanjutan} onClick={() => setLanjutan((v) => !v)}>
            <span>
              <span className="font-semibold">Opsi Lanjutan</span> <span className="text-sm text-muted">(opsional)</span>
              <span className="block text-sm text-muted">
                Otomatis: {modelAuto ? modelAuto.nama : jenjang === "SMK" ? "PjBL / Teaching Factory" : "Discovery Learning / PBL"} · KKTP rubrik 4 skala
              </span>
            </span>
            <ChevronDown className={cn("h-5 w-5 text-muted transition-transform duration-200", lanjutan && "rotate-180")} />
          </button>
          {lanjutan && (
            <div className="grid gap-4 border-t border-line px-5 py-5 sm:grid-cols-2 sm:px-6">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="model">Model pembelajaran</label>
                <select id="model" className="input" value={model} onChange={(e) => setModel(e.target.value)}>
                  <option value="auto">Otomatis{modelAuto ? ` — ${modelAuto.nama}` : ""} (disarankan)</option>
                  {ref?.model.map((m) => (
                    <option key={m.key} value={m.key}>{m.nama}</option>
                  ))}
                </select>
                <p className="hint mt-1">{ref?.model.find((m) => m.key === (model === "auto" ? ref?.modelOtomatis : model))?.ringkas}</p>
              </div>
              <div>
                <span className="label">Pendekatan KKTP</span>
                <div className="seg flex-wrap" role="group">
                  {([["rubrik", "Rubrik 4 skala"], ["deskripsi", "Deskripsi"], ["interval", "Interval nilai"]] as [ModeKKTP, string][]).map(([v, l]) => (
                    <button key={v} type="button" aria-pressed={modeKktp === v} onClick={() => setModeKktp(v)}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <span className="label">Kerangka profil</span>
                <div className="seg flex-wrap" role="group">
                  <button type="button" aria-pressed={kerangka === "p3"} onClick={() => setKerangka("p3")}>Profil Pelajar Pancasila</button>
                  <button type="button" aria-pressed={kerangka === "dpl"} onClick={() => setKerangka("dpl")}>8 Dimensi Profil Lulusan</button>
                </div>
              </div>
              <NumField id="jpm" label="JP per minggu" value={jpMinggu} onChange={setJpMinggu} placeholder={mapelInfo ? `${mapelInfo.jpPerMinggu} (default)` : "default struktur kurikulum"} />
              <NumField id="jpp" label="JP per pertemuan" value={jpPertemuan} onChange={setJpPertemuan} placeholder="otomatis" />
              <NumField id="pg" label="Jumlah soal pilihan ganda" value={jumlahPg} onChange={setJumlahPg} placeholder="otomatis (±2 per TP)" />
              <NumField id="ur" label="Jumlah soal uraian" value={jumlahUraian} onChange={setJumlahUraian} placeholder="otomatis (2 per bab)" />
              <div className="sm:col-span-2">
                <label className="label" htmlFor="cat">Catatan untuk AI</label>
                <textarea id="cat" className="input min-h-[72px]" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: peserta didik banyak dari keluarga petani; tekankan contoh kontekstual pertanian." />
              </div>
              {kejuruan && <p className="hint sm:col-span-2">Mapel kejuruan: kegiatan otomatis memakai standar DUDIKA, job sheet, dan K3LH.</p>}
            </div>
          )}
        </section>

        {error && <p className="rounded border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">{error}</p>}

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-3 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)] sm:p-4">
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink">{mapel || "Mapel belum dipilih"}</span> · {jenjang} Kelas {kelas} · Fase {fase} · {semester} {tahunPelajaran}
          </p>
          <button type="submit" className="btn-primary px-5 py-2.5 text-[15px]" disabled={busy || namaGuru.trim().length < 3 || mapel.trim().length < 2}>
            <Sparkles className="h-4 w-4" /> Buat Perangkat Pembelajaran
          </button>
        </div>
      </form>

      <aside className="space-y-4 lg:col-span-4">
        <div className="card p-5 lg:sticky lg:top-20">
          <h2 className="font-display text-lg font-semibold">Yang akan disusun</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {[
              ["Analisis CP, TP & ATP", "Kode TP berurutan per bab buku"],
              ["Program Tahunan", "Minggu efektif Ganjil & Genap"],
              ["Program Semester", "Matriks bulan × minggu, STS/SAS"],
              ["Modul Ajar / RPP+", "Kegiatan per pertemuan + lampiran"],
              ["KKTP", "Rubrik 4 skala & tindak lanjut"],
              ["Instrumen Asesmen", "Diagnostik, formatif, kisi-kisi & soal"],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-sunken text-xs font-bold tabular-nums text-muted">{i + 1}</span>
                <span>
                  <span className="font-semibold">{t}</span>
                  <span className="block text-muted">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 border-t border-line pt-4 text-sm">
            <p className="text-muted">
              Sekolah: <span className="font-semibold text-ink">{namaSekolah || "belum diatur"}</span>
            </p>
            <Link href="/pengaturan" className="mt-1 inline-flex items-center gap-1 font-semibold text-accent hover:underline">
              Atur kop & pengesahan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent.length > 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><History className="h-4 w-4 text-muted" /> Terakhir dibuat</p>
              <ul className="mt-2 space-y-1">
                {recent.map((r) => (
                  <li key={r.id}>
                    <Link href={`/perangkat/${r.id}`} className="-mx-2 block rounded px-2 py-1.5 transition-colors hover:bg-sunken">
                      <span className="block text-sm font-semibold">{r.judul}</span>
                      <span className="block text-xs text-muted">{r.sub} · {new Date(r.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function SectionTitle({ no, title, icon }: { no: number; title: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-7 w-7 place-items-center rounded bg-accent text-sm font-bold text-accent-ink tabular-nums">{no}</span>
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
        {title} <span className="text-muted">{icon}</span>
      </h2>
    </div>
  );
}

function NumField({ id, label, value, onChange, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} className="input tabular-nums" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} placeholder={placeholder} />
    </div>
  );
}
