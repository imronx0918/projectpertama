"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { toast } from "sonner";
import { initialActionState, type ActionState } from "@/lib/validators";

/**
 * Bungkus Server Action untuk form admin.
 * Submit lewat onSubmit (bukan <form action>) agar React 19 tidak me-reset isian
 * ketika validasi gagal. Toast muncul setiap kali action selesai.
 */
export function useAdminForm(
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>,
  onSuccess?: (state: ActionState, form: HTMLFormElement | null) => void,
) {
  const [state, dispatch, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement | null>(null);
  const cb = useRef(onSuccess);
  useEffect(() => {
    cb.current = onSuccess;
  });

  useEffect(() => {
    if (!state.ts) return;
    if (state.ok) {
      toast.success(state.message ?? "Tersimpan.");
      cb.current?.(state, formRef.current);
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    formRef.current = e.currentTarget;
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return { state, errors: state.errors ?? {}, pending, onSubmit };
}
