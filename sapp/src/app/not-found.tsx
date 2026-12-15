import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <h1 className="font-display text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Perangkat mungkin sudah dihapus atau tautan tidak valid.</p>
      <Link href="/" className="btn-primary mt-5">Kembali ke formulir</Link>
    </div>
  );
}
