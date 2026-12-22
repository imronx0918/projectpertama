"use client";

import { CreditCard, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { refreshOrder } from "@/app/actions/order";
import type { Dict } from "@/lib/i18n";

/** Pesanan PENDING: lanjutkan bayar (halaman penyedia) & cek status. Saat kembali dari sana, status dicek otomatis sekali. */
export function OrderActions({ code, token, paymentUrl, trxId, t }: { code: string; token: string; paymentUrl: string | null; trxId: string | null; t: Dict["order"] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const check = () => start(async () => void (await refreshOrder(code, token, trxId), router.refresh()));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(check, []);

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {paymentUrl && (
        <a href={paymentUrl} className="btn-primary px-6 py-3">
          <CreditCard size={16} /> {t.continuePay}
        </a>
      )}
      <button type="button" onClick={check} disabled={pending} className="btn-ghost px-5 py-3">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} {t.refresh}
      </button>
    </div>
  );
}
