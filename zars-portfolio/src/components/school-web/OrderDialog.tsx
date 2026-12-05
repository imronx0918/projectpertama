"use client";

import { Check, Copy, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/Dialog";
import {
  PAYMENT_SCHEMES,
  buildSchoolOrderMessage,
  formatRupiahID,
  priceFor,
  type PaymentScheme,
  type SchoolTemplateDTO,
} from "@/lib/school-templates";
import { cn, whatsappLink } from "@/lib/utils";

export type OrderRequest = { slug: string; scheme: PaymentScheme };

const POSITIONS = ["Kepala Sekolah", "Wakil Kepala Sekolah", "Operator Sekolah", "Guru / Staf Tata Usaha", "Ketua / Pengurus Yayasan", "Pengasuh Pondok Pesantren"];

const inputCls =
  "w-full rounded-xl border border-white/10 bg-obsidian/70 px-3.5 py-2.5 text-sm text-crisp placeholder:text-slate-600 transition focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/25";

type Errors = Partial<Record<"buyerName" | "position" | "institution", string>>;

/** Modal pemesanan paket website sekolah → pesan WhatsApp terstruktur ke admin zars.my.id. */
export function OrderDialog({
  request,
  onClose,
  templates,
  whatsapp,
}: {
  request: OrderRequest | null;
  onClose: () => void;
  templates: SchoolTemplateDTO[];
  whatsapp: string | null;
}) {
  return (
    <Dialog
      open={request !== null}
      onClose={onClose}
      title="Pesan Paket Website Sekolah"
      description="Isi data singkat berikut. Pesan WhatsApp akan tersusun otomatis untuk admin zars.my.id."
      className="border border-white/10 bg-ink text-crisp"
    >
      {request && <OrderForm request={request} templates={templates} whatsapp={whatsapp} onDone={onClose} />}
    </Dialog>
  );
}

function OrderForm({ request, templates, whatsapp, onDone }: { request: OrderRequest; templates: SchoolTemplateDTO[]; whatsapp: string | null; onDone: () => void }) {
  const router = useRouter();
  const [slug, setSlug] = useState(request.slug);
  const [scheme, setScheme] = useState<PaymentScheme>(request.scheme);
  const [errors, setErrors] = useState<Errors>({});
  const template = templates.find((t) => t.slug === slug) ?? templates[0];
  if (!template) return null;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const buyerName = String(f.get("buyerName") ?? "").trim();
    const position = String(f.get("position") ?? "").trim();
    const institution = String(f.get("institution") ?? "").trim();
    const next: Errors = {};
    if (buyerName.length < 3) next.buyerName = "Tulis nama lengkap pemesan (min. 3 huruf).";
    if (position.length < 3) next.position = "Pilih atau tulis jabatan Anda.";
    if (institution.length < 5) next.institution = "Tulis nama sekolah/yayasan secara lengkap.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const message = buildSchoolOrderMessage({ templateName: template.name, scheme, price: priceFor(template, scheme), buyerName, position, institution });
    if (whatsapp) {
      window.open(whatsappLink(whatsapp, message), "_blank", "noopener,noreferrer");
      toast.success("WhatsApp dibuka. Tinggal tekan kirim, ya!");
      onDone();
      return;
    }
    // Nomor WA belum diatur di /admin/profile → salin pesan lalu arahkan ke form kontak.
    void navigator.clipboard?.writeText(message).catch(() => undefined);
    toast.info("Pesan disalin. Tempelkan di form kontak, admin akan segera membalas.");
    onDone();
    router.push("/#contact");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="order-template" className="mb-1.5 block text-sm text-slate-300">
          Template
        </label>
        <select id="order-template" value={slug} onChange={(e) => setSlug(e.target.value)} className={inputCls}>
          {templates.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm text-slate-300">Skema pembayaran</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(PAYMENT_SCHEMES) as PaymentScheme[]).map((s) => (
            <label
              key={s}
              className={cn(
                "relative flex cursor-pointer flex-col rounded-xl border px-3.5 py-3 transition",
                scheme === s ? "border-accent/70 bg-accent/10" : "border-white/10 hover:border-white/25",
              )}
            >
              <input type="radio" name="scheme" value={s} checked={scheme === s} onChange={() => setScheme(s)} className="sr-only" />
              <span className="text-xs text-slate-400">{PAYMENT_SCHEMES[s].label}</span>
              <span className="mt-0.5 font-semibold tabular-nums">
                {formatRupiahID(priceFor(template, s))}
                <span className="ml-1 text-xs font-normal text-slate-400">{PAYMENT_SCHEMES[s].unit}</span>
              </span>
              {scheme === s && <Check size={15} className="absolute right-3 top-3 text-accent2" aria-hidden />}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="order-name" className="mb-1.5 block text-sm text-slate-300">
          Nama pemesan
        </label>
        <input id="order-name" name="buyerName" autoComplete="name" placeholder="cth. Drs. Ahmad Fauzi, M.Pd." aria-invalid={!!errors.buyerName} className={cn(inputCls, errors.buyerName && "border-rose-500/70")} />
        {errors.buyerName && <p className="mt-1 text-xs text-rose-400">{errors.buyerName}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="order-position" className="mb-1.5 block text-sm text-slate-300">
            Jabatan
          </label>
          <input id="order-position" name="position" list="order-positions" placeholder="Pilih / ketik jabatan" aria-invalid={!!errors.position} className={cn(inputCls, errors.position && "border-rose-500/70")} />
          <datalist id="order-positions">
            {POSITIONS.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          {errors.position && <p className="mt-1 text-xs text-rose-400">{errors.position}</p>}
        </div>
        <div>
          <label htmlFor="order-institution" className="mb-1.5 block text-sm text-slate-300">
            Nama sekolah / yayasan
          </label>
          <input id="order-institution" name="institution" autoComplete="organization" placeholder="cth. SMP Negeri 2 Sukamaju" aria-invalid={!!errors.institution} className={cn(inputCls, errors.institution && "border-rose-500/70")} />
          {errors.institution && <p className="mt-1 text-xs text-rose-400">{errors.institution}</p>}
        </div>
      </div>

      <button type="submit" className="btn-primary w-full py-3">
        {whatsapp ? <MessageCircle size={17} /> : <Copy size={17} />}
        {whatsapp ? "Kirim Pesanan via WhatsApp" : "Salin Pesan & Buka Form Kontak"}
      </button>
      <p className="text-center text-xs text-slate-500">Belum ada pembayaran di tahap ini. Admin akan mengonfirmasi detail & jadwal pengerjaan.</p>
    </form>
  );
}
