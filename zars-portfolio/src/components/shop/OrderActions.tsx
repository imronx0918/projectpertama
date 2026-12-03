"use client";

import { CreditCard, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useEffect, useState, useTransition } from "react";
import { refreshOrder } from "@/app/actions/order";
import type { Dict } from "@/lib/i18n";

/** Pesanan PENDING: lanjutkan bayar (Snap) & cek status. Saat kembali dari Midtrans, status dicek otomatis sekali. */
export function OrderActions({ code, token, snapToken, snapUrl, clientKey, t }: { code: string; token: string; snapToken: string | null; snapUrl: string; clientKey: string; t: Dict["order"] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [paying, setPaying] = useState(false);
  const check = () => start(async () => void (await refreshOrder(code, token), router.refresh()));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(check, []);

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {clientKey && <Script src={snapUrl} data-client-key={clientKey} strategy="afterInteractive" />}
      {snapToken && (
        <button
          type="button"
          disabled={paying}
          onClick={() => {
            if (!window.snap) return;
            setPaying(true);
            const done = () => (setPaying(false), check());
            window.snap.pay(snapToken, { onSuccess: done, onPending: done, onError: done, onClose: done });
          }}
          className="btn-primary px-6 py-3"
        >
          <CreditCard size={16} /> {t.continuePay}
        </button>
      )}
      <button type="button" onClick={check} disabled={pending} className="btn-ghost px-5 py-3">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} {t.refresh}
      </button>
    </div>
  );
}
