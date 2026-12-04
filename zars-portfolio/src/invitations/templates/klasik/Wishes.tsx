"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { sendWish } from "@/app/actions/wish";
import type { WishDTO } from "../../wishes";

const BADGE: Record<string, string> = { YA: "Hadir", TIDAK: "Tidak hadir", RAGU: "Masih ragu" };

export function Wishes({ slug, list, guest }: { slug: string; list: WishDTO[]; guest?: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [shown, setShown] = useState(12);
  const [pending, start] = useTransition();
  return (
    <section id="rsvp">
      <h2 className="hand t-m" data-a="up">Ucapan &amp; Kehadiran</h2>
      <p className="sub" data-a="up">Kami menantikan kehadiran dan doa restu Anda</p>
      <form
        className="card"
        data-a="up"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const data = Object.fromEntries(new FormData(f)) as Record<string, string>;
          start(async () => {
            const r = await sendWish(slug, data);
            setNote(r.message);
            if (r.ok) {
              f.reset();
              router.refresh();
            }
          });
        }}
      >
        <label htmlFor="fNama">Nama</label>
        <input type="text" id="fNama" name="name" maxLength={60} autoComplete="name" placeholder="Masukkan nama Anda" defaultValue={guest} required />
        <span className="lbl" id="hLbl">Konfirmasi kehadiran</span>
        <div className="seg" role="radiogroup" aria-labelledby="hLbl" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
          {(["YA", "TIDAK", "RAGU"] as const).map((v) => (
            <span key={v} style={{ display: "contents" }}>
              <input type="radio" id={`f${v}`} name="attend" value={v} required />
              <label htmlFor={`f${v}`}>{BADGE[v]}</label>
            </span>
          ))}
        </div>
        <label htmlFor="fJumlah">Jumlah yang hadir</label>
        <input type="text" inputMode="numeric" id="fJumlah" name="count" defaultValue="1" maxLength={2} />
        <label htmlFor="fUcapan">Ucapan &amp; doa</label>
        <textarea id="fUcapan" name="message" maxLength={500} placeholder="Tulis ucapan dan doa Anda..." />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Mengirim…" : "Kirim Ucapan"}
        </button>
        <p className="note" role="status">{note}</p>
      </form>
      <div className="wtop" data-a="up">
        <h3>Ucapan dari Para Tamu</h3>
      </div>
      <p className="small">{list.length ? `${list.length} ucapan` : ""}</p>
      {list.length === 0 ? (
        <p className="empty">Belum ada ucapan. Jadilah yang pertama!</p>
      ) : (
        <ul className="wishes">
          {list.slice(0, shown).map((w) => (
            <li key={w.id}>
              <div className="wh">
                <b>{w.name}</b>
                <span className={"badge" + (w.attend === "YA" ? "" : " no")}>{BADGE[w.attend] ?? w.attend}</span>
              </div>
              {w.message && <p>{w.message}</p>}
              <time dateTime={w.createdAt}>{new Date(w.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</time>
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && (
        <button className="btn ghost" type="button" onClick={() => setShown(shown + 12)}>
          Tampilkan lebih banyak
        </button>
      )}
    </section>
  );
}
