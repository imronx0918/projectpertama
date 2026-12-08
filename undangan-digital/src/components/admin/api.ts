"use client";

/** Fetch JSON untuk API admin. Sesi kedaluwarsa (401) → muat ulang ke layar login. */
export async function apiFetch<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...rest.headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 401) {
    setTimeout(() => window.location.reload(), 900);
    throw new Error(data.error ?? "Sesi berakhir, silakan login ulang");
  }
  if (!res.ok) throw new Error(data.error ?? `Permintaan gagal (${res.status})`);
  return data;
}

/** Upload file gambar/audio ke public/uploads lewat /api/upload, kembalikan URL-nya. */
export async function uploadFile(file: File, kind: "image" | "audio"): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("kind", kind);
  const { url } = await apiFetch<{ url: string }>("/api/upload", { method: "POST", body: form });
  return url;
}
