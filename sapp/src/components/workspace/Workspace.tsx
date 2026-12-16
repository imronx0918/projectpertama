"use client";
import { withBase } from "@/lib/base-path";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle, ArrowLeft, Check, ChevronDown, Download, FileArchive, FileText, Loader2, Printer, RotateCcw, Share2,
} from "lucide-react";
import { JENIS_DOKUMEN, TAB_DOKUMEN, type DokumenSet, type JenisDokumen, type ModeKKTP, type PerangkatRecord, type UkuranKertas } from "@/lib/types";
import type { SchoolConfigData } from "@/lib/integration/types";
import { romawi } from "@/lib/kurikulum/fase";
import { cn } from "@/lib/cn";
import { DocSwitch } from "@/components/docs/DocSwitch";
import { EditProvider, setIn, type Path } from "@/components/docs/edit";

type SaveState = "idle" | "saving" | "saved" | "error";

function getIn(obj: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? o : (o as Record<string | number, unknown>)[k]), obj);
}

export function Workspace({ initial, sekolah, engine }: { initial: PerangkatRecord; sekolah: SchoolConfigData; engine: string }) {
  const [p, setP] = useState(initial);
  const [dok, setDok] = useState<Partial<DokumenSet>>(initial.dokumen);
  const [tab, setTab] = useState<JenisDokumen>("atp");
  const [kertas, setKertas] = useState<UkuranKertas>(sekolah.kertasDefault);
  const [save, setSave] = useState<SaveState>("idle");
  const [busyBab, setBusyBab] = useState<number | null>(null);
  const [busyDoc, setBusyDoc] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const timers = useRef<Partial<Record<JenisDokumen, ReturnType<typeof setTimeout>>>>({});
  const latest = useRef(dok);
  latest.current = dok;

  useEffect(() => {
    const h = new URLSearchParams(window.location.search).get("tab") as JenisDokumen | null;
    if (h && (JENIS_DOKUMEN as readonly string[]).includes(h)) setTab(h);
  }, []);

  // Cegah suntingan hilang bila tab ditutup/dimuat ulang sebelum PATCH (debounce 700 ms) selesai.
  useEffect(() => {
    if (save !== "saving") return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [save]);

  const persist = useCallback(
    (jenis: JenisDokumen) => {
      clearTimeout(timers.current[jenis]);
      setSave("saving");
      timers.current[jenis] = setTimeout(async () => {
        try {
          const r = await fetch(withBase(`/api/v1/perangkat/${p.id}`), {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ dokumen: { jenis, konten: latest.current[jenis] } }),
          });
          const j = await r.json();
          if (!j.ok) throw new Error(j.error);
          setSave("saved");
        } catch {
          setSave("error");
        }
      }, 700);
    },
    [p.id],
  );

  const onSet = useCallback(
    (path: Path, value: unknown) => {
      setDok((prev) => {
        const doc = prev[tab];
        const cur = getIn(doc, path);
        const v = Array.isArray(cur) && typeof value === "string" ? value.split(/\n|;\s*/).map((x) => x.trim()).filter(Boolean) : value;
        return { ...prev, [tab]: setIn(doc, path, v) };
      });
      persist(tab);
    },
    [tab, persist],
  );

  async function regenerate(babNo?: number) {
    if (babNo == null && !confirm(`Susun ulang "${TAB_DOKUMEN[tab]}" dari rancangan? Suntingan manual pada dokumen ini akan diganti.`)) return;
    if (babNo != null) setBusyBab(babNo);
    else setBusyDoc(true);
    setNotice(null);
    try {
      const r = await fetch(withBase(`/api/v1/perangkat/${p.id}/regenerate`), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jenis: tab, babNo }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error);
      setP(j.data.perangkat);
      setDok(j.data.perangkat.dokumen);
      setNotice(babNo != null ? `Bab ${babNo} diperbarui (${j.data.sumber}).` : `${TAB_DOKUMEN[tab]} disusun ulang.`);
    } catch (e) {
      setNotice(`Gagal: ${(e as Error).message}`);
    } finally {
      setBusyBab(null);
      setBusyDoc(false);
    }
  }

  function setKktpMode(m: ModeKKTP) {
    if (!dok.kktp) return;
    setDok((prev) => ({ ...prev, kktp: { ...prev.kktp!, mode: m } }));
    persist("kktp");
  }

  const exportUrl = (jenis: string) => withBase(`/api/v1/perangkat/${p.id}/export?jenis=${jenis}&kertas=${kertas}`);
  const cetakUrl = (jenis: string) => withBase(`/perangkat/${p.id}/cetak?jenis=${jenis}&kertas=${kertas}`);
  const r = p.rancangan;
  const i = p.input;
  const bisaRegenBab = ["modul", "kktp", "lampiran", "asesmen"].includes(tab);
  const landscape = tab === "promes";

  if (!r) {
    return (
      <div className="card mx-auto max-w-xl p-6">
        <p className="flex items-center gap-2 font-semibold text-danger"><AlertTriangle className="h-5 w-5" /> Perangkat belum selesai dibuat</p>
        <p className="mt-2 text-sm text-muted">Status: {p.status}. {p.pesanError}</p>
        <Link href="/" className="btn-primary mt-4">Buat ulang</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href="/perangkat" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Riwayat</Link>
          <h1 className="mt-1 font-display text-2xl font-semibold leading-tight sm:text-[28px]">
            {i.mapel} · Kelas {romawi(i.kelas)}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {i.jenjang} · Fase {p.fase}{i.konsentrasi ? ` · ${r.identitas.konsentrasi}` : ""} · Semester {i.semester} {i.tahunPelajaran} · {r.bab.length} bab · {r.bab.reduce((a, b) => a + b.tp.length, 0)} TP · {r.totalJp} JP · {r.modelNama}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg" role="group" aria-label="Ukuran kertas">
            {(["A4", "F4"] as UkuranKertas[]).map((k) => (
              <button key={k} type="button" aria-pressed={kertas === k} onClick={() => setKertas(k)} title={k === "F4" ? "F4 / Folio 21,5 × 33 cm" : "A4 21 × 29,7 cm"}>{k}</button>
            ))}
          </div>
          <a className="btn-secondary" href={exportUrl(tab)}><FileText className="h-4 w-4" /> Unduh .docx</a>
          <div className="relative">
            <button type="button" className="btn-primary" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              <Download className="h-4 w-4" /> Paket lengkap <ChevronDown className="h-4 w-4" />
            </button>
            {menu && (
              <div className="absolute right-0 z-20 mt-1 w-64 overflow-hidden rounded border border-line bg-surface shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]" onMouseLeave={() => setMenu(false)}>
                <a className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-sunken" href={exportUrl("zip")} onClick={() => setMenu(false)}><FileArchive className="h-4 w-4 text-muted" /> ZIP (7 file .docx + gabungan)</a>
                <a className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-sunken" href={exportUrl("paket")} onClick={() => setMenu(false)}><FileText className="h-4 w-4 text-muted" /> Satu file .docx gabungan</a>
                <a className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-sunken" href={cetakUrl("paket")} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}><Printer className="h-4 w-4 text-muted" /> Cetak / PDF semua dokumen</a>
                <a className="flex items-center gap-2 border-t border-line px-3 py-2.5 text-sm hover:bg-sunken" href={withBase(`/api/v1/perangkat/${p.id}/sync`)} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}><Share2 className="h-4 w-4 text-muted" /> Payload JSON sinkronisasi</a>
              </div>
            )}
          </div>
          <a className="btn-secondary" href={cetakUrl(tab)} target="_blank" rel="noreferrer"><Printer className="h-4 w-4" /> Cetak PDF</a>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-paper/95 px-4 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-1 overflow-x-auto py-2" role="tablist">
          {JENIS_DOKUMEN.map((j) => (
            <button
              key={j}
              role="tab"
              aria-selected={tab === j}
              onClick={() => { setTab(j); setNotice(null); }}
              className={cn("shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition-colors duration-150", tab === j ? "bg-ink text-paper" : "text-muted hover:bg-sunken hover:text-ink")}
            >
              {TAB_DOKUMEN[j]}
            </button>
          ))}
          <span className="ml-auto flex shrink-0 items-center gap-1.5 pl-3 text-xs text-muted" aria-live="polite">
            {save === "saving" && <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Menyimpan…</>}
            {save === "saved" && <><Check className="h-3.5 w-3.5 text-ok" /> Tersimpan</>}
            {save === "error" && <span className="text-danger">Gagal menyimpan</span>}
          </span>
        </div>
      </div>

      {/* Toolbar dokumen */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Klik teks/tabel mana pun untuk menyunting. {bisaRegenBab && "Gunakan “Regenerate bab ini” untuk memperbaiki satu bab saja."}</span>
        {tab === "kktp" && dok.kktp && (
          <div className="seg ml-auto" role="group" aria-label="Tampilan KKTP">
            {([["rubrik", "Rubrik"], ["deskripsi", "Deskripsi"], ["interval", "Interval"]] as [ModeKKTP, string][]).map(([m, l]) => (
              <button key={m} type="button" aria-pressed={dok.kktp!.mode === m} onClick={() => setKktpMode(m)}>{l}</button>
            ))}
          </div>
        )}
        <button type="button" className={cn("btn-ghost", tab !== "kktp" && "ml-auto")} onClick={() => regenerate()} disabled={busyDoc}>
          <RotateCcw className={cn("h-4 w-4", busyDoc && "animate-spin")} /> Susun ulang dokumen ini
        </button>
      </div>

      {(engine === "template" || p.pesanError) && (
        <p className="flex items-start gap-2 rounded border border-warn/30 bg-warn/5 px-3 py-2 text-sm text-warn">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {p.pesanError ||
            "Mode template: uraian materi, LKPD, dan soal disusun dari judul bab/sub-bab. Tinjau & sunting isinya, atau isi API key AI di .env lalu gunakan “Regenerate bab ini” untuk penjabaran mendalam."}
        </p>
      )}
      {notice && <p className="rounded border border-line bg-surface px-3 py-2 text-sm" role="status">{notice}</p>}

      {/* Lembar dokumen */}
      <div className="overflow-x-auto pb-4">
        <div
          className={cn(
            "mx-auto bg-white px-6 py-8 shadow-[0_1px_0_rgba(0,0,0,0.04),0_12px_32px_-18px_rgba(0,0,0,0.25)] ring-1 ring-line sm:px-12 sm:py-12",
            landscape ? "w-full min-w-[980px] max-w-[1240px]" : kertas === "F4" ? "max-w-[830px]" : "max-w-[800px]",
          )}
        >
          <EditProvider editable onSet={onSet}>
            <DocSwitch jenis={tab} dok={dok} p={{ ...p, dokumen: dok }} s={sekolah} onRegen={bisaRegenBab ? (n) => regenerate(n) : undefined} busyBab={busyBab} />
          </EditProvider>
        </div>
      </div>
    </div>
  );
}
