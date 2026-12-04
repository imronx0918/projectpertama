"use client";

import { useSyncExternalStore } from "react";

// Keranjang = daftar kunci di localStorage: productId (Template) atau productId:custom (lihat cartKey);
// harga selalu dihitung ulang dari DB saat checkout.
const KEY = "zars-cart";
const EVENT = "zars-cart";
const EMPTY: string[] = [];
let cache: { raw: string | null; ids: string[] } = { raw: null, ids: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.ids;
  let ids: string[] = EMPTY;
  try {
    const v: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(v)) ids = [...new Set(v.filter((x): x is string => typeof x === "string"))];
  } catch {}
  cache = { raw, ids };
  return ids;
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ids,
    count: ids.length,
    has: (id: string) => ids.includes(id),
    add: (id: string) => !read().includes(id) && write([...read(), id]),
    remove: (id: string) => write(read().filter((x) => x !== id)),
    set: (next: string[]) => write(next),
    clear: () => write([]),
  };
}
