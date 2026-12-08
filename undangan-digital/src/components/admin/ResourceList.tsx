"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { SPRING } from "@/components/ui/motion";
import { apiFetch } from "./api";
import { Button, IconButton } from "./fields";
import { useToast } from "./Toast";

type Base = { id: number };

interface ResourceListProps<T extends Base, F extends Record<string, unknown>> {
  resource: "stories" | "gifts" | "guests";
  items: T[];
  onChange: (items: T[]) => void;
  empty: F;
  toForm: (item: T) => F;
  renderForm: (draft: F, set: <K extends keyof F>(key: K, value: F[K]) => void) => ReactNode;
  renderItem: (item: T) => ReactNode;
  orderable?: boolean;
  addLabel: string;
  /** Tambahkan item baru di awal (mis. daftar tamu terbaru) alih-alih di akhir. */
  prepend?: boolean;
  itemName: string;
}

/** Daftar CRUD generik: tambah, edit inline, hapus, dan ubah urutan. */
export function ResourceList<T extends Base, F extends Record<string, unknown>>({
  resource,
  items,
  onChange,
  empty,
  toForm,
  renderForm,
  renderItem,
  orderable,
  addLabel,
  prepend,
  itemName,
}: ResourceListProps<T, F>) {
  const notify = useToast();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<F>(empty);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof F>(key: K, value: F[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const startNew = () => {
    setDraft(empty);
    setEditing("new");
  };
  const startEdit = (item: T) => {
    setDraft(toForm(item));
    setEditing(item.id);
  };

  const save = async () => {
    setBusy(true);
    try {
      if (editing === "new") {
        const { item } = await apiFetch<{ item: T }>(`/api/admin/${resource}`, { method: "POST", json: draft });
        onChange(prepend ? [item, ...items] : [...items, item]);
        notify(`${itemName} ditambahkan`);
      } else if (typeof editing === "number") {
        const { item } = await apiFetch<{ item: T }>(`/api/admin/${resource}/${editing}`, { method: "PUT", json: draft });
        onChange(items.map((i) => (i.id === item.id ? item : i)));
        notify(`${itemName} diperbarui`);
      }
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan", "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: T) => {
    if (!window.confirm(`Hapus ${itemName.toLowerCase()} ini?`)) return;
    try {
      await apiFetch(`/api/admin/${resource}/${item.id}`, { method: "DELETE" });
      onChange(items.filter((i) => i.id !== item.id));
      notify(`${itemName} dihapus`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus", "error");
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
    try {
      await apiFetch(`/api/admin/${resource}`, { method: "PATCH", json: { ids: next.map((i) => i.id) } });
    } catch (err) {
      onChange(items);
      notify(err instanceof Error ? err.message : "Gagal mengubah urutan", "error");
    }
  };

  const form = (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={SPRING}
      className="overflow-hidden"
    >
      <div className="mt-2 rounded-3xl border border-accent/30 bg-accent/5 p-4">
        <div className="grid gap-4 sm:grid-cols-2">{renderForm(draft, set)}</div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setEditing(null)}>
            <X className="h-4 w-4" /> Batal
          </Button>
          <Button onClick={save} loading={busy}>
            Simpan
          </Button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div>
      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {items.map((item, index) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={SPRING}
              className="rounded-3xl border border-ink/10 bg-surface/40 p-4"
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">{renderItem(item)}</div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                  {orderable && (
                    <>
                      <IconButton label="Naikkan" onClick={() => move(index, -1)} disabled={index === 0}>
                        <ArrowUp className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Turunkan" onClick={() => move(index, 1)} disabled={index === items.length - 1}>
                        <ArrowDown className="h-4 w-4" />
                      </IconButton>
                    </>
                  )}
                  <IconButton label="Edit" onClick={() => startEdit(item)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="Hapus" danger onClick={() => remove(item)}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
              <AnimatePresence>{editing === item.id && form}</AnimatePresence>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length === 0 && editing !== "new" && (
        <p className="rounded-3xl border border-dashed border-ink/20 px-4 py-6 text-center text-sm text-muted">
          Belum ada data.
        </p>
      )}
      <AnimatePresence>{editing === "new" && form}</AnimatePresence>
      {editing !== "new" && (
        <Button variant="soft" onClick={startNew} className="mt-4">
          <Plus className="h-4 w-4" /> {addLabel}
        </Button>
      )}
    </div>
  );
}
