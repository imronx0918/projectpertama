/** Kolom teks berisi JSON array string (SQLite tidak punya tipe array). Data rusak → []. */
export function parseJsonList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const v: unknown = JSON.parse(value);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x !== "") : [];
  } catch {
    return [];
  }
}
