"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sendWish } from "@/app/actions/wish";
import type { WishDTO } from "../../wishes";
import { burst, rel, Type } from "./fx";

/** Ucapan & kehadiran — sama dengan bagian #rsvp undangan PHP. */
export function Wishes({ slug, list, guest }: { slug: string; list: WishDTO[]; guest?: string }) {
  const router = useRouter();
  const btn = useRef<HTMLButtonElement>(null);
  const [note, setNote] = useState("");
  const [shown, setShown] = useState(12);
  const [sending, setSending] = useState(false);
  const [, setTick] = useState(0);
  // waktu relatif dihitung di klien saja (hindari beda render server/klien)
  useEffect(() => setTick(1), []);
  const hadir = list.filter((w) => w.attend === "YA").length;
  return (
    <section id="rsvp">
      <Type className="hand t-m" text="Ucapan & Kehadiran" />
      <p className="sub" data-a="up">Kami menantikan kehadiran dan doa restu Anda</p>
      <form
        className="card"
        data-a="up"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const fd = new FormData(f);
          const nama = String(fd.get("name") ?? "").trim();
          const attend = fd.get("attend");
          if (!nama) {
            setNote("Mohon isi nama Anda.");
            (f.elements.namedItem("name") as HTMLInputElement).focus();
            return;
          }
          if (!attend) return setNote("Mohon pilih konfirmasi kehadiran.");
          setSending(true);
          setNote("");
          const r = await sendWish(slug, { name: nama, attend: String(attend), count: "1", message: String(fd.get("message") ?? ""), website: String(fd.get("website") ?? "") }).catch(() => ({
            ok: false,
            message: "Gagal mengirim. Periksa koneksi lalu coba lagi.",
          }));
          setSending(false);
          setNote(r.ok ? "Terima kasih, ucapan Anda sudah terkirim." : r.message);
          if (btn.current && (r.ok || slug.startsWith("demo-"))) burst(btn.current);
          if (r.ok) {
            (f.elements.namedItem("message") as HTMLTextAreaElement).value = "";
            setShown(12);
            router.refresh();
          }
        }}
      >
        <label htmlFor="fNama">Nama</label>
        <input type="text" id="fNama" name="name" maxLength={60} autoComplete="name" placeholder="Masukkan nama Anda" defaultValue={guest} required />
        <span className="lbl" id="hLbl">
          Konfirmasi kehadiran
        </span>
        <div className="seg" role="radiogroup" aria-labelledby="hLbl">
          <input type="radio" id="fYa" name="attend" value="YA" />
          <label htmlFor="fYa">Hadir</label>
          <input type="radio" id="fTidak" name="attend" value="TIDAK" />
          <label htmlFor="fTidak">Tidak hadir</label>
        </div>
        <label htmlFor="fUcapan">Ucapan &amp; doa</label>
        <textarea id="fUcapan" name="message" maxLength={500} placeholder="Tulis ucapan dan doa Anda..." />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button ref={btn} className="btn" type="submit" disabled={sending}>
          {sending ? "Mengirim..." : "Kirim Ucapan"}
        </button>
        <p className="note" role="status">
          {note}
        </p>
      </form>
      <div className="wtop" data-a="up">
        <h3>Ucapan dari Para Tamu</h3>
        <svg className="cake wig" viewBox="0 0 70 70" aria-hidden="true"><rect className="fp" x="14" y="38" width="42" height="22" rx="3" /><rect className="fp" x="22" y="20" width="26" height="18" rx="3" /><path className="dd" d="M14 44c4 4 7-2 10 2s7-2 10 2 7-2 10 2 7-2 12 0M22 25c3 3 6-2 9 1s6-2 9 1 6-2 8 0M8 62H62M35 20V14" /><use href="#heart" x="29" y="3" width="12" height="12" fill="var(--c)" /></svg>
      </div>
      <p className="small">{list.length ? `${list.length} ucapan · ${hadir} konfirmasi hadir` : ""}</p>
      <ul className="wishes">
        {list.length === 0 && <p className="empty">Belum ada ucapan. Jadilah yang pertama mendoakan.</p>}
        {list.slice(0, shown).map((w, k) => (
          <li key={w.id} style={{ "--k": Math.min(k, 10) } as React.CSSProperties}>
            <div className="wh">
              <b>{w.name || "Tamu"}</b>
              <span className={"badge" + (w.attend === "YA" ? "" : " no")}>{w.attend === "YA" ? "✓ Hadir" : "Tidak hadir"}</span>
            </div>
            {w.message && <p>{w.message}</p>}
            <time dateTime={w.createdAt} suppressHydrationWarning>
              {typeof window === "undefined" ? "" : rel(w.createdAt)}
            </time>
          </li>
        ))}
      </ul>
      {list.length > shown && (
        <button className="btn ghost" id="moreWishes" type="button" onClick={() => setShown(shown + 12)}>
          Tampilkan lebih banyak
        </button>
      )}
    </section>
  );
}
