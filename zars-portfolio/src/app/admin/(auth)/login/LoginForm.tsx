"use client";

import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { loginAction } from "@/app/admin/_actions/auth";
import { initialActionState } from "@/lib/validators";

export function LoginForm({ from }: { from: string }) {
  const [state, action, pending] = useActionState(loginAction, initialActionState);
  const [show, setShow] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  }

  useEffect(() => {
    if (state.ts && !state.ok && state.message) toast.error(state.message);
  }, [state]);

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <input type="hidden" name="from" value={from} />
      <div>
        <label htmlFor="email" className="admin-label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className="admin-input" placeholder="admin@zars.my.id" />
        {state.errors?.email && <p className="mt-1 text-xs text-red-600">{state.errors.email[0]}</p>}
      </div>
      <div>
        <label htmlFor="password" className="admin-label">
          Password
        </label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className="admin-input pr-10" />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-400 hover:text-slate-700"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {state.errors?.password && <p className="mt-1 text-xs text-red-600">{state.errors.password[0]}</p>}
      </div>
      {state.message && !state.ok && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="admin-btn-primary w-full py-2.5">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
        {pending ? "Memverifikasi…" : "Masuk"}
      </button>
    </form>
  );
}
