"use client";

import { Loader2, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { checkoutInvitation } from "@/app/actions/invitation";
import { formatRupiah } from "@/lib/i18n";

/** Kartu "Bayar & Tayangkan" di editor draf. */
export function PayCard({ id, token, price, customPrice, pendingUrl, manual }: { id: string; token: string; price: number; customPrice: number | null; pendingUrl: string | null; manual: boolean }) {
  const [variant, setVariant] = useState<"TEMPLATE" | "CUSTOM">("TEMPLATE");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  if (pendingUrl)
    return (
      <section className="admin-card space-y-3 border-amber-300 p-5">
        <h2 className="font-semibold">Menunggu pembayaran</h2>
        <p className="text-sm text-slate-600">Pesanan untuk undangan ini sudah dibuat. Selesaikan pembayaran; setelah lunas undangan langsung tayang dan semua bagian terbuka.</p>
        <a href={pendingUrl} className="admin-btn-primary">
          Lihat pesanan &amp; cara bayar
        </a>
      </section>
    );

  const options = [{ v: "TEMPLATE" as const, label: "Template", note: "Isi sendiri dengan desain ini", price }, ...(customPrice != null ? [{ v: "CUSTOM" as const, label: "Custom", note: "Desain disesuaikan khusus oleh kami", price: customPrice }] : [])];
  return (
    <form
      className="admin-card space-y-4 border-red-200 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        start(async () => {
          const r = await checkoutInvitation({ id, token, variant, name: f.name, email: f.email, whatsapp: f.whatsapp });
          if (r.ok) location.href = r.url;
          else {
            setErrors(r.errors ?? {});
            setMsg(r.message);
          }
        });
      }}
    >
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-red-600" />
        <h2 className="font-semibold">Bayar &amp; Tayangkan</h2>
      </div>
      <p className="text-sm text-slate-600">Setelah lunas: undangan tayang di alamat Anda selama 1 tahun, dan kisah, acara, galeri, musik, tanda kasih, serta buku tamu terbuka.</p>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Pilih paket</legend>
        {options.map((o) => (
          <label key={o.v} className={"cursor-pointer rounded-lg border p-3 " + (variant === o.v ? "border-red-500 bg-red-50" : "border-slate-200")}>
            <input type="radio" name="variant" value={o.v} checked={variant === o.v} onChange={() => setVariant(o.v)} className="sr-only" />
            <span className="block text-sm font-semibold">
              {o.label} · {formatRupiah(o.price)}
            </span>
            <span className="text-xs text-slate-500">{o.note}</span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["name", "Nama", "text", "name"], ["email", "Email", "email", "email"], ["whatsapp", "No. WhatsApp", "tel", "tel"]] as const).map(([n, l, type, ac]) => (
          <label key={n} className="block">
            <span className="admin-label">{l}</span>
            <input name={n} type={type} autoComplete={ac} required className="admin-input" aria-invalid={!!errors[n]} />
            {errors[n] && <span className="mt-1 block text-xs text-red-600">{errors[n]}</span>}
          </label>
        ))}
      </div>
      {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
      <button type="submit" disabled={pending} className="admin-btn-primary w-full">
        {pending && <Loader2 size={14} className="animate-spin" />} {manual ? "Buat pesanan" : "Bayar sekarang"}
      </button>
      <p className="text-xs text-slate-500">{manual ? "Pembayaran via transfer bank; instruksi muncul setelah pesanan dibuat." : "Pembayaran aman diproses Midtrans (QRIS, VA bank, e-wallet)."}</p>
    </form>
  );
}
