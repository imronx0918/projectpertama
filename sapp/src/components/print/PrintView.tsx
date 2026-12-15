"use client";
import { useEffect } from "react";
import { Printer } from "lucide-react";
import type { JenisDokumen, PerangkatRecord, UkuranKertas } from "@/lib/types";
import type { SchoolConfigData } from "@/lib/integration/types";
import { DocSwitch } from "@/components/docs/DocSwitch";

const SIZE: Record<UkuranKertas, [string, string]> = { A4: ["210mm", "297mm"], F4: ["215mm", "330mm"] };

export function PrintView({ p, sekolah, jenisList, kertas, auto }: { p: PerangkatRecord; sekolah: SchoolConfigData; jenisList: JenisDokumen[]; kertas: UkuranKertas; auto: boolean }) {
  const [w, h] = SIZE[kertas];
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => window.print(), 600);
    return () => clearTimeout(t);
  }, [auto]);
  return (
    <div className="bg-white">
      <style>{`
        @page { size: ${w} ${h}; margin: 20mm 20mm 20mm 25mm; }
        @page lanskap { size: ${h} ${w}; margin: 15mm 15mm 15mm 15mm; }
        .lanskap { page: lanskap; }
        @media screen { .sheet { max-width: 820px; margin: 24px auto; padding: 48px; box-shadow: 0 1px 6px rgba(0,0,0,.12); } .sheet.lanskap { max-width: 1240px; } }
        @media print { .sheet { break-after: page; } .sheet:last-child { break-after: auto; } }
      `}</style>
      <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2 text-sm">
        <span className="text-muted">Pratinjau cetak · kertas {kertas} · gunakan “Simpan sebagai PDF” pada dialog cetak.</span>
        <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Cetak / Simpan PDF</button>
      </div>
      {jenisList.map((j) => (
        <div key={j} className={`sheet ${j === "promes" ? "lanskap" : ""}`}>
          <DocSwitch jenis={j} dok={p.dokumen} p={p} s={sekolah} />
        </div>
      ))}
    </div>
  );
}
