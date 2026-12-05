"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Download, RotateCcw, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MAJORS, SCHOOL, TRACKS } from "./data";

type Field = "fullName" | "nisn" | "birthDate" | "origin" | "major" | "track" | "phone";
type Values = Record<Field, string>;
type Receipt = Values & { number: string; createdAt: string };

const EMPTY: Values = { fullName: "", nisn: "", birthDate: "", origin: "", major: "", track: TRACKS[0]!, phone: "" };

function validate(v: Values) {
  const e: Partial<Record<Field, string>> = {};
  if (v.fullName.trim().length < 3) e.fullName = "Tulis nama lengkap sesuai akta kelahiran.";
  if (!/^\d{10}$/.test(v.nisn.trim())) e.nisn = "NISN terdiri dari 10 digit angka.";
  if (!v.birthDate) e.birthDate = "Pilih tanggal lahir.";
  if (v.origin.trim().length < 5) e.origin = "Tulis nama SMP/MTs asal.";
  if (!v.major) e.major = "Pilih program keahlian.";
  if (!/^08\d{8,11}$/.test(v.phone.replace(/\D/g, ""))) e.phone = "Gunakan format 08xxxxxxxxxx.";
  return e;
}

/** Hash string sederhana (deterministik) untuk nomor & pola QR simulasi. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Pola mirip QR (dekoratif, bukan QR yang bisa dipindai). */
function PseudoQr({ seed, className }: { seed: string; className?: string }) {
  const n = 21;
  let x = hash(seed) || 1;
  const cells: [number, number][] = [];
  const finder = (r: number, c: number) => [0, n - 7].some((a) => r >= a && r < a + 7 && c < 7) || (r < 7 && c >= n - 7);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      if (!finder(r, c) && (x >>> 0) % 2 === 0) cells.push([r, c]);
    }
  const box = (r: number, c: number) => (
    <g key={`${r}-${c}`}>
      <rect x={c} y={r} width="7" height="7" fill="#111827" />
      <rect x={c + 1} y={r + 1} width="5" height="5" fill="#fff" />
      <rect x={c + 2} y={r + 2} width="3" height="3" fill="#111827" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className={className} aria-hidden shapeRendering="crispEdges">
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
      {cells.map(([r, c]) => (
        <rect key={`${r}.${c}`} x={c} y={r} width="1" height="1" fill="#111827" />
      ))}
      {box(0, 0)}
      {box(0, n - 7)}
      {box(n - 7, 0)}
    </svg>
  );
}

const input = "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:outline-none focus:ring-2";
const ok = "border-gray-300 focus:border-[#047857] focus:ring-[#047857]/20";
const bad = "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20";

export function PpdbSimulator() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const set = (k: Field) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const major = MAJORS.find((m) => m.code === values.major)!;
    const seq = String((hash(values.nisn + values.fullName) % 900) + 100).padStart(4, "0");
    setReceipt({
      ...values,
      major: `${major.name} (${major.code})`,
      number: `PPDB27-${major.code}-${seq}`,
      createdAt: new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date()),
    });
  }

  const err = (k: Field) => errors[k] && <p className="mt-1 text-xs text-rose-600">{errors[k]}</p>;

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <AnimatePresence mode="wait" initial={false}>
        {receipt ? (
          <motion.div key="receipt" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#047857]">
              <CheckCircle2 size={18} /> Pendaftaran simulasi berhasil
            </p>
            <div className="relative mt-4 overflow-hidden rounded-2xl border-2 border-dashed border-[#047857]/40">
              <span aria-hidden className="pointer-events-none absolute right-[-10%] top-1/2 -translate-y-1/2 -rotate-12 select-none text-6xl font-black tracking-widest text-[#047857]/[0.06]">
                SIMULASI
              </span>
              <div className="bg-[#047857] px-5 py-3 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-100">Bukti Pendaftaran PPDB 2027/2028</p>
                <p className="font-semibold">{SCHOOL.name}</p>
              </div>
              <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto]">
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  {[
                    ["No. Pendaftaran", receipt.number],
                    ["Nama", receipt.fullName],
                    ["NISN", receipt.nisn],
                    ["Asal sekolah", receipt.origin],
                    ["Program keahlian", receipt.major],
                    ["Jalur", receipt.track],
                    ["Waktu daftar", `${receipt.createdAt} WIB`],
                  ].map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-gray-500">{k}</dt>
                      <dd className={cn("font-medium text-gray-900", k === "No. Pendaftaran" && "font-mono text-[#047857]")}>{v}</dd>
                    </div>
                  ))}
                </dl>
                <PseudoQr seed={receipt.number} className="h-24 w-24 justify-self-start rounded-md border border-gray-200 sm:justify-self-end" />
              </div>
              <p className="border-t border-dashed border-gray-200 bg-amber-50 px-5 py-3 text-xs leading-relaxed text-amber-800">
                Langkah berikutnya: unggah berkas persyaratan. Jadwal tes minat bakat dikirim ke WhatsApp <b>{receipt.phone}</b>.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toast.info("Pada website asli, bukti pendaftaran dapat diunduh dalam format PDF.")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                <Download size={16} /> Unduh PDF
              </button>
              <button
                type="button"
                onClick={() => (setReceipt(null), setValues(EMPTY))}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <RotateCcw size={16} /> Isi ulang
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D97706]">Coba sekarang</p>
              <h3 className="mt-1 text-xl font-bold tracking-tight text-gray-900">Formulir Simulasi Pendaftaran</h3>
              <p className="mt-1 text-sm text-gray-500">Data hanya diproses di browser Anda dan tidak dikirim ke mana pun.</p>
            </div>
            <div>
              <label htmlFor="ppdb-name" className="mb-1 block text-sm font-medium text-gray-700">Nama lengkap</label>
              <input id="ppdb-name" value={values.fullName} onChange={set("fullName")} autoComplete="name" placeholder="cth. Ahmad Rizky Pratama" className={cn(input, errors.fullName ? bad : ok)} />
              {err("fullName")}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ppdb-nisn" className="mb-1 block text-sm font-medium text-gray-700">NISN</label>
                <input id="ppdb-nisn" value={values.nisn} onChange={set("nisn")} inputMode="numeric" maxLength={10} placeholder="10 digit" className={cn(input, "font-mono", errors.nisn ? bad : ok)} />
                {err("nisn")}
              </div>
              <div>
                <label htmlFor="ppdb-birth" className="mb-1 block text-sm font-medium text-gray-700">Tanggal lahir</label>
                <input id="ppdb-birth" type="date" value={values.birthDate} onChange={set("birthDate")} min="2009-01-01" max="2014-12-31" className={cn(input, errors.birthDate ? bad : ok)} />
                {err("birthDate")}
              </div>
            </div>
            <div>
              <label htmlFor="ppdb-origin" className="mb-1 block text-sm font-medium text-gray-700">Asal sekolah (SMP/MTs)</label>
              <input id="ppdb-origin" value={values.origin} onChange={set("origin")} placeholder="cth. SMP Negeri 21 Semarang" className={cn(input, errors.origin ? bad : ok)} />
              {err("origin")}
            </div>
            <div>
              <label htmlFor="ppdb-major" className="mb-1 block text-sm font-medium text-gray-700">Program keahlian pilihan</label>
              <select id="ppdb-major" value={values.major} onChange={set("major")} className={cn(input, errors.major ? bad : ok)}>
                <option value="">— Pilih jurusan —</option>
                {MAJORS.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
              {err("major")}
            </div>
            <fieldset>
              <legend className="mb-1.5 block text-sm font-medium text-gray-700">Jalur pendaftaran</legend>
              <div className="flex flex-wrap gap-2">
                {TRACKS.map((t) => (
                  <label
                    key={t}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#047857]/40",
                      values.track === t ? "border-[#047857] bg-[#047857] text-white" : "border-gray-300 text-gray-600 hover:border-[#047857]",
                    )}
                  >
                    <input type="radio" name="track" value={t} checked={values.track === t} onChange={set("track")} className="sr-only" />
                    {t}
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="ppdb-phone" className="mb-1 block text-sm font-medium text-gray-700">No. WhatsApp orang tua/wali</label>
              <input id="ppdb-phone" value={values.phone} onChange={set("phone")} inputMode="tel" placeholder="08xxxxxxxxxx" className={cn(input, errors.phone ? bad : ok)} />
              {err("phone")}
            </div>
            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-bold text-gray-950 transition hover:bg-[#F59E0B] active:scale-[0.99]">
              <Send size={16} /> Kirim Pendaftaran (Simulasi)
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
