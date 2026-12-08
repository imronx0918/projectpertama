"use client";

import { motion } from "framer-motion";
import { ImagePlus, Loader2, Save, Undo2 } from "lucide-react";
import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { SPRING } from "@/components/ui/motion";
import { uploadFile } from "./api";
import { useToast } from "./Toast";

export function Panel({
  title,
  description,
  icon,
  actions,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING}
      className="glass squircle p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent2 to-accent text-onaccent shadow-[inset_2px_2px_0_rgb(var(--highlight)/.6)]">
              {icon}
            </span>
          )}
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </motion.section>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

export function TextInput(props: ComponentProps<"input">) {
  return <input {...props} className={`input-glass ${props.className ?? ""}`} />;
}

export function TextArea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`input-glass resize-y ${props.className ?? ""}`} />;
}

export function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input-glass appearance-none">
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-sm font-semibold text-ink"
    >
      <span
        className={`relative flex h-7 w-12 items-center rounded-full p-1 transition-colors ${checked ? "bg-accent" : "bg-ink/15"}`}
        style={{ boxShadow: "inset 2px 2px 5px rgb(var(--shadow) / .2)" }}
      >
        <motion.span
          layout
          transition={SPRING}
          className="h-5 w-5 rounded-full bg-white shadow-md"
          style={{ marginLeft: checked ? "auto" : 0 }}
        />
      </span>
      {label}
    </button>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  loading,
  type = "button",
  className = "",
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "soft" | "danger" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit";
  className?: string;
  title?: string;
}) {
  const styles = {
    primary: "btn-tactile",
    soft: "btn-soft",
    danger: "btn-soft !text-rose-600",
    ghost: "inline-flex items-center justify-center gap-2 font-semibold text-muted hover:text-ink",
  }[variant];
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      whileHover={disabled || loading ? undefined : { y: -2 }}
      whileTap={disabled || loading ? undefined : { scale: 0.94 }}
      transition={SPRING}
      className={`${styles} rounded-2xl px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
}

export function IconButton({
  children,
  onClick,
  label,
  danger,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.85 }}
      transition={SPRING}
      className={`btn-soft h-9 w-9 shrink-0 rounded-xl disabled:opacity-30 ${danger ? "!text-rose-600" : ""}`}
    >
      {children}
    </motion.button>
  );
}

/** Bilah simpan/batalkan yang muncul hanya bila ada perubahan. */
export function SaveBar({ dirty, saving, onSave, onReset }: { dirty: boolean; saving: boolean; onSave: () => void; onReset: () => void }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
      {dirty && (
        <span className="mr-auto text-xs font-semibold text-accent">● Ada perubahan yang belum disimpan</span>
      )}
      <Button variant="ghost" onClick={onReset} disabled={!dirty || saving}>
        <Undo2 className="h-4 w-4" /> Batalkan
      </Button>
      <Button onClick={onSave} disabled={!dirty} loading={saving}>
        <Save className="h-4 w-4" /> Simpan
      </Button>
    </div>
  );
}

/** Tombol upload gambar dengan pratinjau bulat-organik. */
export function ImageUpload({ value, onChange, label }: { value: string; onChange: (url: string) => void; label: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadFile(file, "image"));
      notify("Foto ter-upload. Jangan lupa klik Simpan.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload gagal", "error");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <div className="flex items-center gap-4">
      <div className="blob relative h-24 w-20 shrink-0 border-2 border-glow/70 bg-gradient-to-br from-soft to-accent shadow-lg">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-onaccent">
            <ImagePlus className="h-6 w-6" />
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
            <Loader2 className="h-6 w-6 animate-spin" />
          </span>
        )}
      </div>
      <div className="space-y-2">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <Button variant="soft" onClick={() => inputRef.current?.click()} loading={busy}>
          <ImagePlus className="h-4 w-4" /> {value ? "Ganti Foto" : "Upload Foto"}
        </Button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="block text-xs font-semibold text-rose-500">
            Hapus foto
          </button>
        )}
      </div>
    </div>
  );
}
