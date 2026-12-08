"use client";

import { Check, Copy, ExternalLink, Eye, EyeOff, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { saveInvitation } from "@/app/actions/invitation";
import type { InvitationContent } from "@/invitations/content";
import type { InvitationState } from "@/invitations/state";
import { TEMPLATES } from "@/invitations/templates";
import type { TemplateKey } from "@/invitations/template-keys";
import type { Perks } from "@/invitations/pricing";
import { PhotoInput } from "./PhotoInput";

type Props = {
  id: string;
  token: string;
  slug: string;
  templateKey: TemplateKey;
  state: InvitationState;
  initial: InvitationContent;
  activeUntil: string | null;
  /** Bagian yang termasuk paket yang dibayar. */
  perks: Perks;
  /** Kartu bayar (draf) atau alat bagikan/buku tamu (aktif). */
  aside?: ReactNode;
  /** Draf: kartu bayar di bawah isian (isi dulu, bayar setelah cocok) kecuali sudah ada pesanan menunggu bayar. */
  asideFirst?: boolean;
};

type Save = "idle" | "saving" | "saved" | "error";

export function Editor({ id, token, slug, templateKey, state, initial, activeUntil, perks, aside, asideFirst = true }: Props) {
  const [c, setC] = useState(initial);
  const [save, setSave] = useState<Save>("idle");
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const first = useRef(true);
  const draft = state === "DRAFT";
  const ctx = { id, token };
  const { Component } = TEMPLATES[templateKey];

  // Simpan otomatis 800 ms setelah berhenti mengetik.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSave("saving");
    const t = setTimeout(async () => {
      const r = await saveInvitation(id, token, c).catch(() => "error" as const);
      setSave(r === "ok" ? "saved" : "error");
    }, 800);
    return () => clearTimeout(t);
  }, [c, id, token]);

  const up = (fn: (d: InvitationContent) => void) =>
    setC((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">zars.my.id/u/{slug}</p>
          <p className="text-xs text-slate-500">
            {draft ? "Draf — belum tayang" : state === "ACTIVE" ? `Tayang · aktif sampai ${activeUntil ? new Date(activeUntil).toLocaleDateString("id-ID", { dateStyle: "long" }) : "-"}` : "Tidak aktif"}
          </p>
        </div>
        <span role="status" className="inline-flex items-center gap-1 text-xs text-slate-500">
          {save === "saving" && <><Loader2 size={13} className="animate-spin" /> Menyimpan…</>}
          {save === "saved" && <><Check size={13} className="text-emerald-600" /> Tersimpan</>}
          {save === "error" && <span className="text-red-600">Gagal menyimpan — periksa isian</span>}
        </span>
        <button
          type="button"
          className="admin-btn-secondary"
          onClick={() => navigator.clipboard?.writeText(location.href).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1800)))}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Tersalin" : "Salin tautan edit"}
        </button>
        {state === "ACTIVE" && (
          <a href={`/u/${slug}`} target="_blank" rel="noopener noreferrer" className="admin-btn-primary">
            <ExternalLink size={14} /> Lihat undangan
          </a>
        )}
        <button type="button" className="admin-btn-secondary lg:hidden" onClick={() => setShowPreview((v) => !v)} aria-pressed={showPreview}>
          {showPreview ? <EyeOff size={14} /> : <Eye size={14} />} Pratinjau
        </button>
      </header>
      <p className="bg-amber-50 px-4 py-2 text-xs text-amber-900">
        Simpan tautan halaman ini (tombol <b>Salin tautan edit</b>). Siapa pun yang memegang tautan ini bisa mengubah undangan Anda — jangan dibagikan.
      </p>

      <div className="mx-auto grid max-w-6xl gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className={"space-y-5 " + (showPreview ? "hidden lg:block" : "")}>
          {asideFirst ? (
            aside
          ) : (
            <ol className="admin-card flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm text-slate-600">
              <li><b>1.</b> Isi nama &amp; tanggal</li>
              <li><b>2.</b> Cek pratinjau</li>
              <li><b>3.</b> Pilih paket &amp; bayar</li>
              <li className="ml-auto">
                <a href="#bayar" className="font-medium text-red-600 hover:underline">Ke pembayaran ↓</a>
              </li>
            </ol>
          )}

          <Card title="Mempelai">
            {(["pria", "wanita"] as const).map((k) => (
              <div key={k} className="space-y-3 rounded-lg border border-slate-200 p-4">
                <p className="text-sm font-semibold">{k === "pria" ? "Mempelai pria" : "Mempelai wanita"}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Text label="Nama panggilan" value={c[k].panggilan} max={30} onChange={(v) => up((d) => void (d[k].panggilan = v))} />
                  <Text label="Nama lengkap" value={c[k].lengkap} max={80} onChange={(v) => up((d) => void (d[k].lengkap = v))} />
                </div>
                {!draft && (
                  <>
                    <Text label="Keterangan" value={c[k].keterangan} max={60} hint="Mis. Putra pertama dari" onChange={(v) => up((d) => void (d[k].keterangan = v))} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Text label="Nama ayah" value={c[k].ayah} max={80} onChange={(v) => up((d) => void (d[k].ayah = v))} />
                      <Text label="Nama ibu" value={c[k].ibu} max={80} onChange={(v) => up((d) => void (d[k].ibu = v))} />
                    </div>
                    <PhotoInput ctx={ctx} label="Foto wajah (di sampul)" value={c.foto[k]} onChange={(v) => up((d) => void (d.foto[k] = v))} />
                  </>
                )}
              </div>
            ))}
            <PhotoInput ctx={ctx} label="Foto berdua (bingkai utama)" value={c.foto.sampul} onChange={(v) => up((d) => void (d.foto.sampul = v))} />
          </Card>

          <Card title="Acara">
            {draft ? (
              <Text label="Tanggal acara utama" type="date" value={c.acara[0].tanggal} onChange={(v) => up((d) => void (d.acara[0].tanggal = v))} />
            ) : (
              <>
                {c.acara.map((a, i) => (
                  <div key={i} className="space-y-3 rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">Acara {i + 1}</p>
                      {c.acara.length > 1 && (
                        <button type="button" className="text-slate-400 hover:text-red-600" aria-label={`Hapus acara ${i + 1}`} onClick={() => up((d) => void d.acara.splice(i, 1))}>
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Text label="Nama acara" value={a.nama} max={40} onChange={(v) => up((d) => void (d.acara[i].nama = v))} />
                      <Text label="Tanggal" type="date" value={a.tanggal} onChange={(v) => up((d) => void (d.acara[i].tanggal = v))} />
                      <Text label="Mulai" type="time" value={a.mulai} onChange={(v) => up((d) => void (d.acara[i].mulai = v))} />
                      <Text label="Selesai (kosong = selesai)" type="time" value={a.selesai} onChange={(v) => up((d) => void (d.acara[i].selesai = v))} />
                    </div>
                    <label className="block">
                      <span className="admin-label">Zona waktu</span>
                      <select className="admin-input" value={a.zona} onChange={(e) => up((d) => void (d.acara[i].zona = e.target.value as "WIB"))}>
                        <option>WIB</option>
                        <option>WITA</option>
                        <option>WIT</option>
                      </select>
                    </label>
                    <Text label="Tempat" value={a.tempat} max={100} onChange={(v) => up((d) => void (d.acara[i].tempat = v))} />
                    <Text label="Alamat" value={a.alamat} max={300} multiline onChange={(v) => up((d) => void (d.acara[i].alamat = v))} />
                    <Text label="Tautan Google Maps" value={a.maps} max={500} hint="Diawali https://" onChange={(v) => up((d) => void (d.acara[i].maps = v))} />
                  </div>
                ))}
                {c.acara.length < 4 && (
                  <button type="button" className="admin-btn-secondary" onClick={() => up((d) => void d.acara.push({ ...d.acara[d.acara.length - 1], nama: "Acara" }))}>
                    <Plus size={14} /> Tambah acara
                  </button>
                )}
              </>
            )}
          </Card>

          <Card title="Warna tema">
            <div className="grid grid-cols-3 gap-3">
              {([["utama", "Warna utama"], ["latar", "Latar"], ["tinta", "Teks"]] as const).map(([k, l]) => (
                <label key={k} className="block">
                  <span className="admin-label">{l}</span>
                  <input type="color" className="h-10 w-full cursor-pointer rounded border border-slate-200" value={c.tema[k]} onChange={(e) => up((d) => void (d.tema[k] = e.target.value))} />
                </label>
              ))}
            </div>
          </Card>

          {draft ? (
            <div className="admin-card flex items-start gap-3 p-5 text-sm text-slate-600">
              <Lock size={18} className="mt-0.5 shrink-0 text-slate-400" />
              <p>Kisah, ayat, acara lengkap, galeri, musik, tanda kasih, dan buku tamu terbuka setelah undangan dibayar.</p>
            </div>
          ) : (
            <FullSections c={c} up={up} ctx={ctx} perks={perks} />
          )}
          {!asideFirst && aside}
        </div>

        <div className={showPreview ? "" : "hidden lg:block"}>
          <div className="sticky top-20">
            <p className="mb-2 text-xs text-slate-500">Pratinjau langsung{draft && " — sebagian bagian terkunci sampai dibayar"}</p>
            <div className="mx-auto h-[calc(100vh-7rem)] w-full max-w-[420px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <Component content={c} mode={draft ? "draft" : "full"} preview />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type Up = (fn: (d: InvitationContent) => void) => void;

const PERK_LABELS: [keyof Perks, string][] = [["story", "Love Story"], ["gallery", "Galeri foto"], ["video", "Video"], ["live", "Live streaming"], ["gift", "Alamat kirim kado"]];

function FullSections({ c, up, ctx, perks }: { c: InvitationContent; up: Up; ctx: { id: string; token: string }; perks: Perks }) {
  const locked = PERK_LABELS.filter(([k]) => !perks[k]).map(([, l]) => l);
  return (
    <>
      <Card title="Salam & ayat">
        <Text label="Salam pembuka" value={c.teks.salam} max={120} onChange={(v) => up((d) => void (d.teks.salam = v))} />
        <Text label="Kalimat pembuka" value={c.teks.pembuka} max={500} multiline onChange={(v) => up((d) => void (d.teks.pembuka = v))} />
        <Toggle label="Tampilkan ayat" checked={c.ayat.aktif} onChange={(v) => up((d) => void (d.ayat.aktif = v))} />
        {c.ayat.aktif && (
          <>
            <Text label="Teks ayat" value={c.ayat.teks} max={800} multiline onChange={(v) => up((d) => void (d.ayat.teks = v))} />
            <Text label="Sumber" value={c.ayat.sumber} max={80} onChange={(v) => up((d) => void (d.ayat.sumber = v))} />
          </>
        )}
      </Card>

      {perks.story && (
        <Card title="Kisah">
          <Toggle label="Tampilkan kisah" checked={c.kisah.aktif} onChange={(v) => up((d) => void (d.kisah.aktif = v))} />
          {c.kisah.aktif && (
            <>
              <Text label="Judul bagian" value={c.kisah.judul} max={40} onChange={(v) => up((d) => void (d.kisah.judul = v))} />
              {c.kisah.bab.map((b, i) => (
                <div key={i} className="space-y-3 rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Bab {i + 1}</p>
                    <button type="button" className="text-slate-400 hover:text-red-600" aria-label={`Hapus bab ${i + 1}`} onClick={() => up((d) => void d.kisah.bab.splice(i, 1))}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                    <Text label="Tahun" value={b.tahun} max={20} onChange={(v) => up((d) => void (d.kisah.bab[i].tahun = v))} />
                    <Text label="Judul" value={b.judul} max={80} onChange={(v) => up((d) => void (d.kisah.bab[i].judul = v))} />
                  </div>
                  <Text label="Cerita" value={b.isi} max={1200} multiline onChange={(v) => up((d) => void (d.kisah.bab[i].isi = v))} />
                </div>
              ))}
              {c.kisah.bab.length < 8 && (
                <button type="button" className="admin-btn-secondary" onClick={() => up((d) => void d.kisah.bab.push({ tahun: "", judul: "", isi: "" }))}>
                  <Plus size={14} /> Tambah bab
                </button>
              )}
            </>
          )}
        </Card>
      )}

      {perks.gallery > 0 && (
        <Card title={`Galeri (maks. ${perks.gallery} foto)`}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {c.foto.galeri.map((src, i) => (
              <div key={src} className="relative">
                <img src={src} alt={`Foto galeri ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                <button type="button" aria-label={`Hapus foto ${i + 1}`} className="absolute right-1 top-1 rounded bg-white/90 p-1 text-red-600" onClick={() => up((d) => void d.foto.galeri.splice(i, 1))}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          {c.foto.galeri.length < perks.gallery && <PhotoInput ctx={ctx} label="Tambah foto" value="" onChange={(v) => v && up((d) => void d.foto.galeri.push(v))} />}
          <p className="text-xs text-slate-500">Tiga foto pertama tampil di bagian hitung mundur.</p>
        </Card>
      )}

      <Card title="Musik">
        <PhotoInput ctx={ctx} kind="music" label="Lagu (MP3, maks. 8 MB)" value={c.musik.file} onChange={(v) => up((d) => void (d.musik.file = v))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="Judul lagu" value={c.musik.judul} max={80} onChange={(v) => up((d) => void (d.musik.judul = v))} />
          <Text label="Penyanyi" value={c.musik.artis} max={80} onChange={(v) => up((d) => void (d.musik.artis = v))} />
        </div>
        <p className="text-xs text-slate-500">Pastikan Anda berhak memakai lagu yang diunggah.</p>
      </Card>

      {(perks.video || perks.live) && (
        <Card title="Video & live streaming">
          {perks.video && (
            <Text
              label="Video YouTube (opsional)"
              type="url"
              value={c.video.url}
              max={300}
              hint="Tempel tautan video YouTube, mis. https://youtu.be/xxxx — tampil setelah galeri."
              onChange={(v) => up((d) => void (d.video.url = v.trim()))}
            />
          )}
          {perks.live && (
            <>
              <Toggle label="Tampilkan live streaming" checked={c.live.aktif} onChange={(v) => up((d) => void (d.live.aktif = v))} />
              {c.live.aktif && (
                <>
                  <Text
                    label="Tautan siaran"
                    type="url"
                    value={c.live.url}
                    max={500}
                    hint="YouTube Live, Instagram, Zoom, atau lainnya — diawali https://"
                    onChange={(v) => up((d) => void (d.live.url = v.trim()))}
                  />
                  <Text label="Kalimat (opsional)" value={c.live.teks} max={200} multiline onChange={(v) => up((d) => void (d.live.teks = v))} />
                </>
              )}
            </>
          )}
        </Card>
      )}

      <Card title="Tanda kasih">
        <Toggle label="Tampilkan tanda kasih" checked={c.hadiah.aktif} onChange={(v) => up((d) => void (d.hadiah.aktif = v))} />
        {c.hadiah.aktif && (
          <>
            <Text label="Kalimat" value={c.hadiah.teks} max={300} multiline onChange={(v) => up((d) => void (d.hadiah.teks = v))} />
            {c.hadiah.rekening.map((r, i) => (
              <div key={i} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-3">
                <Text label="Bank / dompet" value={r.bank} max={30} onChange={(v) => up((d) => void (d.hadiah.rekening[i].bank = v))} />
                <Text label="Nomor" value={r.nomor} max={30} onChange={(v) => up((d) => void (d.hadiah.rekening[i].nomor = v))} />
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Text label="Atas nama" value={r.nama} max={60} onChange={(v) => up((d) => void (d.hadiah.rekening[i].nama = v))} />
                  </div>
                  <button type="button" className="mb-2 text-slate-400 hover:text-red-600" aria-label={`Hapus rekening ${i + 1}`} onClick={() => up((d) => void d.hadiah.rekening.splice(i, 1))}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
            {c.hadiah.rekening.length < 4 && (
              <button type="button" className="admin-btn-secondary" onClick={() => up((d) => void d.hadiah.rekening.push({ bank: "", nomor: "", nama: "" }))}>
                <Plus size={14} /> Tambah rekening
              </button>
            )}
            {perks.gift && (
              <>
                <p className="pt-2 text-sm font-semibold">Alamat kirim kado (opsional)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Text label="Penerima" value={c.hadiah.kado.penerima} max={60} onChange={(v) => up((d) => void (d.hadiah.kado.penerima = v))} />
                  <Text label="Telepon" value={c.hadiah.kado.telepon} max={20} onChange={(v) => up((d) => void (d.hadiah.kado.telepon = v))} />
                </div>
                <Text label="Alamat" value={c.hadiah.kado.alamat} max={300} multiline onChange={(v) => up((d) => void (d.hadiah.kado.alamat = v))} />
              </>
            )}
          </>
        )}
      </Card>

      {locked.length > 0 && (
        <div className="admin-card flex items-start gap-3 p-5 text-sm text-slate-600">
          <Lock size={18} className="mt-0.5 shrink-0 text-slate-400" />
          <p>{locked.join(", ")} tidak termasuk Paket Hemat. Tersedia di Paket Terima Beres; galeri & video juga bisa ditambah lewat layanan tambahan galeri.</p>
        </div>
      )}

      <Card title="Penutup">
        <Text label="Kalimat penutup" value={c.teks.penutup} max={500} multiline onChange={(v) => up((d) => void (d.teks.penutup = v))} />
        <Text label="Salam penutup" value={c.teks.salamPenutup} max={120} onChange={(v) => up((d) => void (d.teks.salamPenutup = v))} />
        <Text label="Keluarga yang mengundang" value={c.teks.keluarga} max={300} multiline hint="Satu baris per keluarga" onChange={(v) => up((d) => void (d.teks.keluarga = v))} />
      </Card>
    </>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="admin-card space-y-4 p-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Text({ label, value, onChange, max, multiline, type = "text", hint }: { label: string; value: string; onChange: (v: string) => void; max?: number; multiline?: boolean; type?: string; hint?: string }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      {multiline ? (
        <textarea className="admin-input" rows={3} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="admin-input" type={type} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-4 w-4 accent-red-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
