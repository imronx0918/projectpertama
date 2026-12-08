/** Ditampilkan bila database belum dibuat / di-seed. */
export function SetupNotice() {
  return (
    <main className="theme-bg flex min-h-screen items-center justify-center p-6">
      <div className="glass squircle max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">Database belum siap</h1>
        <p className="mt-3 text-sm text-muted">Jalankan perintah berikut di folder proyek, lalu muat ulang halaman:</p>
        <pre className="mt-4 rounded-2xl bg-ink/90 p-4 text-left text-sm text-white">npm run setup</pre>
      </div>
    </main>
  );
}
