"use client";

import { Loader2, PencilLine } from "lucide-react";
import { useState, useTransition } from "react";
import { issueEditLink } from "@/app/actions/invitation";

export function OpenEditorButton({ code, token, itemId, label }: { code: string; token: string; itemId: string; label: string }) {
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={pending}
        className="btn-primary px-5 py-2.5"
        onClick={() =>
          start(async () => {
            const r = await issueEditLink(code, token, itemId);
            if (r?.error) setErr(r.error);
          })
        }
      >
        {pending ? <Loader2 size={16} className="animate-spin" /> : <PencilLine size={16} />} {label}
      </button>
      {err && <p className="text-sm text-accent">{err}</p>}
    </>
  );
}
