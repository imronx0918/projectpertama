"use client";

import { Check, Loader2, Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { checkoutInvitation } from "@/app/actions/invitation";
import { TIER_INFO, TIERS, type AddonDTO, type Tier } from "@/invitations/pricing";
import { formatRupiah } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { id: string; token: string; prices: Record<Tier, number | null>; addons: AddonDTO[]; defaultTier: Tier; pendingUrl: string | null; manual: boolean };

/** Kartu "Bayar & Tayangkan" di editor draf: pilih paket + add-on, total dihitung otomatis (server menghitung ulang). */
export function PayCard({ id, token, prices, addons, defaultTier, pendingUrl, manual }: Props) {
  const [tier, setTier] = useState<Tier>(defaultTier);
  const [picked, setPicked] = useState<string[]>([]);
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

  const tiers = TIERS.filter((t) => prices[t] != null);
  const total = (prices[tier] ?? 0) + addons.filter((a) => picked.includes(a.id)).reduce((n, a) => n + a.price, 0);
  return (
    <form
      id="bayar"
      className="admin-card scroll-mt-24 space-y-4 border-red-200 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        start(async () => {
          const r = await checkoutInvitation({ id, token, tier, addonIds: picked, name: f.name, email: f.email, whatsapp: f.whatsapp });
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
      <fieldset className="space-y-2">
        <legend className="admin-label">Pilih paket</legend>
        {tiers.map((t) => {
          const info = TIER_INFO[t];
          return (
            <label key={t} className={cn("block cursor-pointer rounded-lg border p-3", tier === t ? "border-red-500 bg-red-50" : "border-slate-200")}>
              <input type="radio" name="tier" value={t} checked={tier === t} onChange={() => setTier(t)} className="sr-only" />
              {info.popular && <span className="mb-1.5 inline-block rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">Paling diminati</span>}
              <span className="block text-sm font-semibold">
                {info.name.id} · {formatRupiah(prices[t]!)}
              </span>
              <span className="text-xs text-slate-500">{info.tagline.id}</span>
            </label>
          );
        })}
      </fieldset>
      <p className="text-xs text-slate-600">
        {tier === "HEMAT"
          ? "Anda mengisi sendiri di editor ini. Setelah lunas undangan tayang selama 6 bulan."
          : "Setelah lunas, kirim data, foto & teks lewat formulir brief di halaman pesanan — admin yang menginput sampai siap sebar."}
      </p>
      {addons.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="admin-label">Layanan tambahan (opsional)</legend>
          {addons.map((a) => {
            const on = picked.includes(a.id);
            return (
              <label key={a.id} className={cn("flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-sm", on ? "border-red-400 bg-red-50" : "border-slate-200")}>
                <input type="checkbox" checked={on} onChange={() => setPicked(on ? picked.filter((x) => x !== a.id) : [...picked, a.id])} className="h-4 w-4 accent-red-600" />
                <span className="flex-1">{a.name}</span>
                <span className="font-medium">+{formatRupiah(a.price)}</span>
              </label>
            );
          })}
        </fieldset>
      )}
      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
        <span className="text-sm text-slate-600">Total</span>
        <span className="text-lg font-bold" aria-live="polite">
          {formatRupiah(total)}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["name", "Nama", "text", "name"], ["email", "Email", "email", "email"], ["whatsapp", "No. WhatsApp", "tel", "tel"]] as const).map(([n, l, type, ac]) => (
          <label key={n} className="block">
            <span className="admin-label">{l}</span>
            <input name={n} type={type} autoComplete={ac} required className="admin-input" aria-invalid={!!errors[n]} />
            {errors[n] && <span className="mt-1 block text-xs text-red-600">{errors[n]}</span>}
          </label>
        ))}
      </div>
      {msg && (
        <p role="alert" className="text-sm text-red-600">
          {msg}
        </p>
      )}
      <button type="submit" disabled={pending} className="admin-btn-primary w-full">
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} {manual ? "Buat pesanan" : "Bayar sekarang"}
      </button>
      <p className="text-xs text-slate-500">{manual ? "Pembayaran via transfer bank; instruksi & tombol kirim rincian ke WhatsApp admin muncul setelah pesanan dibuat." : "Pembayaran aman diproses penyedia pembayaran resmi (QRIS, VA bank, dan lainnya)."}{" "}
        Dengan memesan, Anda menyetujui{" "}
        <a href="/syarat-ketentuan" target="_blank" className="underline">
          Syarat & Ketentuan
        </a>
        .
      </p>
    </form>
  );
}
