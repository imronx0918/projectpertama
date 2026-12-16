"use client";
import { withBase } from "@/lib/base-path";
import { useState } from "react";
import { Check, ImagePlus, Loader2, Minus, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { SchoolConfigData } from "@/lib/integration/types";
import type { JenisNomor } from "@/lib/types";
import { Kop } from "@/components/docs/views";
import { KOP_UKURAN_DEFAULT, KOP_UKURAN_MAX, KOP_UKURAN_MIN, klemUkuranKop, type KopUkuranKey } from "@/lib/kop";

type Field = { k: keyof SchoolConfigData; label: string; ph?: string; span?: string; hint?: string };
const FIELDS: Field[] = [
  { k: "instansiInduk1", label: "Instansi induk (baris 1)", ph: "PEMERINTAH PROVINSI JAWA TIMUR", span: "sm:col-span-6" },
  { k: "instansiInduk2", label: "Instansi induk (baris 2)", ph: "DINAS PENDIDIKAN", span: "sm:col-span-6" },
  { k: "namaSekolah", label: "Nama sekolah", ph: "SMK Negeri 1 …", span: "sm:col-span-8" },
  { k: "npsn", label: "NPSN", ph: "20512345", span: "sm:col-span-4" },
  { k: "alamat", label: "Alamat", ph: "Jl. Pendidikan No. 1", span: "sm:col-span-8" },
  { k: "kota", label: "Kota/Kabupaten", ph: "Kota Malang", span: "sm:col-span-4", hint: "Dipakai pada tempat & tanggal pengesahan." },
  { k: "telepon", label: "Telepon", ph: "(0341) 123456", span: "sm:col-span-4" },
  { k: "email", label: "Email", ph: "info@sekolah.sch.id", span: "sm:col-span-4" },
  { k: "website", label: "Website", ph: "www.sekolah.sch.id", span: "sm:col-span-4" },
  { k: "kepalaSekolah", label: "Nama kepala sekolah (beserta gelar)", ph: "Dr. Nama Kepala, M.Pd.", span: "sm:col-span-8" },
  { k: "nipKepala", label: "NIP kepala sekolah", ph: "1970…", span: "sm:col-span-4" },
];

const UKURAN_KOP: { k: KopUkuranKey; label: string }[] = [
  { k: "kopUkuranInstansi", label: "Instansi induk" },
  { k: "kopUkuranSekolah", label: "Nama sekolah" },
  { k: "kopUkuranAlamat", label: "NPSN & alamat" },
  { k: "kopUkuranKontak", label: "Telepon & email" },
];

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/image\/(png|jpe?g)/.test(file.type)) return reject(new Error("Logo harus berformat PNG atau JPG"));
    if (file.size > 1_000_000) return reject(new Error("Ukuran logo maksimal 1 MB"));
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export function PengaturanForm({ sekolah, guru }: { sekolah: SchoolConfigData; guru: { nama: string; nip: string; jenisNomor: JenisNomor } }) {
  const [s, setS] = useState(sekolah);
  const [g, setG] = useState(guru);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [err, setErr] = useState<string | null>(null);
  const upd = (k: keyof SchoolConfigData, v: unknown) => setS((x) => ({ ...x, [k]: v }));

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setState("saving");
    setErr(null);
    try {
      const r1 = await fetch(withBase("/api/v1/sekolah"), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(s) });
      const j1 = await r1.json();
      if (!j1.ok) throw new Error(j1.error);
      if (g.nama.trim().length >= 3) {
        const r2 = await fetch(withBase("/api/v1/guru"), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(g) });
        const j2 = await r2.json();
        if (!j2.ok) throw new Error(j2.error);
      }
      setState("saved");
      setTimeout(() => setState("idle"), 2000);
    } catch (e2) {
      setErr((e2 as Error).message);
      setState("idle");
    }
  }

  const Logo = ({ k, label }: { k: "logoDataUrl" | "logoKananUrl"; label: string }) => (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-3">
        <div className="grid h-16 w-16 place-items-center overflow-hidden rounded border border-dashed border-line bg-sunken">
          {s[k] ? <img src={s[k]!} alt="" className="max-h-16 max-w-16 object-contain" /> : <ImagePlus className="h-5 w-5 text-muted" />}
        </div>
        <label className="btn-secondary cursor-pointer">
          Pilih gambar
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try { upd(k, await readImage(f)); } catch (x) { setErr((x as Error).message); }
            }}
          />
        </label>
        {s[k] && <button type="button" className="btn-ghost px-2" onClick={() => upd(k, null)} aria-label="Hapus logo"><Trash2 className="h-4 w-4" /></button>}
      </div>
    </div>
  );

  return (
    <form onSubmit={simpan} className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div>
          <h1 className="font-display text-3xl font-semibold">Pengaturan sekolah</h1>
          <p className="text-muted">Identitas ini otomatis terpasang pada kop surat dan kolom tanda tangan semua dokumen.</p>
        </div>
        <section className="card grid gap-4 p-5 sm:grid-cols-12 sm:p-6">
          {FIELDS.map((f) => (
            <div key={f.k} className={f.span}>
              <label className="label" htmlFor={f.k}>{f.label}</label>
              <input id={f.k} className="input" value={(s[f.k] as string) ?? ""} placeholder={f.ph} onChange={(e) => upd(f.k, e.target.value)} />
              {f.hint && <p className="hint mt-1">{f.hint}</p>}
            </div>
          ))}
          <div className="sm:col-span-6"><Logo k="logoDataUrl" label="Logo kiri (sekolah/pemda)" /></div>
          <div className="sm:col-span-6"><Logo k="logoKananUrl" label="Logo kanan (opsional)" /></div>
          <div className="sm:col-span-6">
            <span className="label">Jenjang utama</span>
            <div className="seg">
              {["SD", "SMP", "SMK"].map((j) => <button key={j} type="button" aria-pressed={s.jenjangUtama === j} onClick={() => upd("jenjangUtama", j)}>{j}</button>)}
            </div>
          </div>
          <div className="sm:col-span-6">
            <span className="label">Ukuran kertas default</span>
            <div className="seg">
              {(["A4", "F4"] as const).map((k) => <button key={k} type="button" aria-pressed={s.kertasDefault === k} onClick={() => upd("kertasDefault", k)}>{k === "F4" ? "F4 (21,5 × 33 cm)" : "A4"}</button>)}
            </div>
          </div>
        </section>
        <section className="card grid gap-4 p-5 sm:grid-cols-12 sm:p-6" aria-labelledby="judul-ukuran-kop">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-12">
            <h2 id="judul-ukuran-kop" className="font-display text-xl font-semibold">Ukuran huruf kop</h2>
            <button type="button" className="btn-ghost px-2 text-sm" onClick={() => setS((x) => ({ ...x, ...KOP_UKURAN_DEFAULT }))}>
              <RotateCcw className="h-4 w-4" /> Kembalikan bawaan
            </button>
          </div>
          {UKURAN_KOP.map(({ k, label }) => (
            <div key={k} className="sm:col-span-6">
              <label className="label" htmlFor={k}>{label}</label>
              <div className="flex items-center gap-1.5">
                <button type="button" className="btn-secondary px-2.5" aria-label={`Perkecil huruf ${label}`} disabled={s[k] <= KOP_UKURAN_MIN} onClick={() => upd(k, klemUkuranKop(s[k] - 1))}>
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id={k}
                  type="number"
                  inputMode="numeric"
                  min={KOP_UKURAN_MIN}
                  max={KOP_UKURAN_MAX}
                  className="input w-16 px-1 text-center tabular-nums"
                  value={s[k]}
                  onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) upd(k, n); }}
                  onBlur={() => upd(k, klemUkuranKop(s[k]))}
                />
                <button type="button" className="btn-secondary px-2.5" aria-label={`Perbesar huruf ${label}`} disabled={s[k] >= KOP_UKURAN_MAX} onClick={() => upd(k, klemUkuranKop(s[k] + 1))}>
                  <Plus className="h-4 w-4" />
                </button>
                <span className="text-sm text-muted">pt</span>
              </div>
            </div>
          ))}
          <p className="hint sm:col-span-12">
            Dalam satuan pt seperti di Word ({KOP_UKURAN_MIN}–{KOP_UKURAN_MAX}). Berlaku untuk pratinjau, Cetak PDF, dan file .docx. Bawaan: {KOP_UKURAN_DEFAULT.kopUkuranInstansi} / {KOP_UKURAN_DEFAULT.kopUkuranSekolah} / {KOP_UKURAN_DEFAULT.kopUkuranAlamat} / {KOP_UKURAN_DEFAULT.kopUkuranKontak} pt.
          </p>
        </section>
        <section className="card grid gap-4 p-5 sm:grid-cols-12 sm:p-6">
          <h2 className="font-display text-xl font-semibold sm:col-span-12">Profil guru (lokal)</h2>
          <div className="sm:col-span-7">
            <label className="label" htmlFor="gnama">Nama guru</label>
            <input id="gnama" className="input" value={g.nama} onChange={(e) => setG({ ...g, nama: e.target.value })} />
          </div>
          <div className="sm:col-span-5">
            <label className="label" htmlFor="gnip">NIP / NIY</label>
            <div className="flex gap-2">
              <select className="input w-[92px] px-2" value={g.jenisNomor} onChange={(e) => setG({ ...g, jenisNomor: e.target.value as JenisNomor })} aria-label="Jenis nomor">
                <option>NIP</option><option>NIY</option><option>NUPTK</option><option value="-">—</option>
              </select>
              <input id="gnip" className="input" value={g.nip} onChange={(e) => setG({ ...g, nip: e.target.value })} />
            </div>
          </div>
          <p className="hint sm:col-span-12">Saat digabung ke aplikasi sekolah, profil ini diisi otomatis dari session login (lihat INTEGRATION.md).</p>
        </section>
        {err && <p className="rounded border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">{err}</p>}
        <button className="btn-primary px-5 py-2.5" disabled={state === "saving"}>
          {state === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : state === "saved" ? <Check className="h-4 w-4" /> : null}
          {state === "saved" ? "Tersimpan" : "Simpan pengaturan"}
        </button>
      </div>
      <aside className="lg:col-span-5">
        <div className="lg:sticky lg:top-20">
          <p className="mb-2 text-sm font-semibold text-muted">Pratinjau kop surat</p>
          <div className="doc bg-white p-6 ring-1 ring-line">
            <Kop s={s} />
            <p className="text-center text-[15px] font-bold uppercase">Modul Ajar</p>
            <div className="mt-24 grid grid-cols-2 gap-4 text-center text-[13px]">
              <div><p>Mengetahui,</p><p>Kepala {s.namaSekolah || "Sekolah"}</p><div className="h-14" /><p className="font-bold underline">{s.kepalaSekolah || "(...........)"}</p><p>NIP. {s.nipKepala || "-"}</p></div>
              <div><p>{s.kota || "........"}, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p><p>Guru Mata Pelajaran</p><div className="h-14" /><p className="font-bold underline">{g.nama || "(...........)"}</p><p>{g.jenisNomor === "-" ? "NIP/NIY" : g.jenisNomor}. {g.nip || "-"}</p></div>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
