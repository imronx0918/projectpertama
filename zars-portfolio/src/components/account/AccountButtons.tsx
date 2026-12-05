"use client";

import { Loader2, LogOut, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { deleteMyAccount, saveOrderToAccount } from "@/app/actions/account";
import type { Dict } from "@/lib/i18n";

export function AccountButtons({ t }: { t: Dict["account"] }) {
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <form action="/api/auth/logout" method="post">
        <button type="submit" className="btn-ghost px-4 py-2 text-sm">
          <LogOut size={15} /> {t.logout}
        </button>
      </form>
      <button
        type="button"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-accent"
        onClick={async () => {
          if (!confirm(t.deleteConfirm)) return;
          await deleteMyAccount();
          router.push("/");
          router.refresh();
        }}
      >
        <Trash2 size={15} /> {t.delete}
      </button>
    </div>
  );
}

export function SaveOrderButton({ code, token, t }: { code: string; token: string; t: Dict["account"] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="btn-ghost px-4 py-2 text-sm"
      onClick={async () => {
        setBusy(true);
        const r = await saveOrderToAccount(code, token).catch(() => ({ ok: false }));
        setBusy(false);
        if (r.ok) toast.success(t.savedToast);
        else toast.error(t.otherAccount);
        router.refresh();
      }}
    >
      {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {t.saveToAccount}
    </button>
  );
}
