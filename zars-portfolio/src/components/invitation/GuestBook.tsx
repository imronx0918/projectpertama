"use client";

import { Download, Eye, EyeOff } from "lucide-react";
import { useState, useTransition } from "react";
import { toggleWish } from "@/app/actions/invitation";
import type { WishDTO } from "@/invitations/wishes";

const LABEL: Record<string, string> = { YA: "Hadir", TIDAK: "Tidak hadir", RAGU: "Ragu" };

export function GuestBook({ id, token, initial }: { id: string; token: string; initial: WishDTO[] }) {
  const [list, setList] = useState(initial);
  const [, start] = useTransition();
  const hadir = list.filter((w) => w.attend === "YA").reduce((n, w) => n + w.count, 0);
  return (
    <section className="admin-card space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Buku tamu</h2>
        <a href={`/api/invitation/wishes?id=${id}&k=${token}`} className="admin-btn-secondary" rel="noreferrer">
          <Download size={14} /> Unduh CSV
        </a>
      </div>
      <p className="text-sm text-slate-600">
        {list.length} ucapan · {hadir} orang akan hadir
      </p>
      {list.length === 0 ? (
        <p className="text-sm text-slate-500">Belum ada ucapan.</p>
      ) : (
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {list.map((w) => (
            <li key={w.id} className={"rounded-lg border border-slate-200 p-3 text-sm " + (w.hidden ? "opacity-50" : "")}>
              <div className="flex items-center justify-between gap-2">
                <b className="font-medium">{w.name}</b>
                <span className="text-xs text-slate-500">
                  {LABEL[w.attend]}
                  {w.attend === "YA" && ` · ${w.count} orang`}
                </span>
              </div>
              {w.message && <p className="mt-1 text-slate-700">{w.message}</p>}
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900"
                onClick={() =>
                  start(async () => {
                    if (await toggleWish(id, token, w.id, !w.hidden)) setList((l) => l.map((x) => (x.id === w.id ? { ...x, hidden: !x.hidden } : x)));
                  })
                }
              >
                {w.hidden ? <Eye size={12} /> : <EyeOff size={12} />} {w.hidden ? "Tampilkan lagi" : "Sembunyikan dari undangan"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
