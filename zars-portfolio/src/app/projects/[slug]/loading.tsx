/** Tampil seketika saat link detail diketuk, selagi halaman diambil dari server. */
export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-obsidian" role="status" aria-live="polite">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
      <span className="sr-only">Memuat…</span>
    </div>
  );
}
