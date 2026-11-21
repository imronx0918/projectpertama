"use client";

import { Loader2, Send } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { toast } from "sonner";
import { sendMessage } from "@/app/actions/contact";
import { initialActionState } from "@/lib/validators";
import { cn } from "@/lib/utils";

const inputCls =
  "w-full rounded-xl border bg-obsidian/70 px-4 py-3 text-sm text-crisp placeholder:text-slate-600 transition focus:outline-none focus:ring-2";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1.5 text-xs text-rose-400">{messages[0]}</p>;
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  // onSubmit (bukan <form action>) agar isian tidak ter-reset saat validasi gagal
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  }

  useEffect(() => {
    if (!state.ts) return;
    if (state.ok) {
      toast.success(state.message);
      formRef.current?.reset();
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state]);

  const err = (k: string) => state.errors?.[k];
  const ring = (k: string) =>
    err(k) ? "border-rose-500/60 focus:ring-rose-500/30" : "border-slate-700/70 focus:border-accent/60 focus:ring-accent/20";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="glass relative rounded-2xl p-6 sm:p-8">
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm text-slate-300">
            Name
          </label>
          <input id="name" name="name" required autoComplete="name" placeholder="Your name" aria-invalid={!!err("name")} className={cn(inputCls, ring("name"))} />
          <FieldError messages={err("name")} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm text-slate-300">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" aria-invalid={!!err("email")} className={cn(inputCls, ring("email"))} />
          <FieldError messages={err("email")} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="subject" className="mb-1.5 block text-sm text-slate-300">
            Subject <span className="text-slate-600">(optional)</span>
          </label>
          <input id="subject" name="subject" placeholder="Project inquiry, collaboration, …" className={cn(inputCls, ring("subject"))} />
          <FieldError messages={err("subject")} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="body" className="mb-1.5 block text-sm text-slate-300">
            Message
          </label>
          <textarea
            id="body"
            name="body"
            required
            rows={5}
            placeholder="Tell me about your project, timeline, and goals…"
            aria-invalid={!!err("body")}
            className={cn(inputCls, "resize-y", ring("body"))}
          />
          <FieldError messages={err("body")} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs text-slate-500">{"// stored securely, never shared"}</p>
        <button type="submit" disabled={pending} className="btn-primary px-6 py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {pending ? "Sending…" : "Send Message"}
        </button>
      </div>
    </form>
  );
}
