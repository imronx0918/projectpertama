import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-obsidian px-6 text-center">
      <div>
        <p className="font-mono text-sm text-accent">HTTP 404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Route not found.</h1>
        <p className="mt-3 font-mono text-sm text-slate-500">$ curl -I {"<this-page>"} → 404</p>
        <Link href="/" className="btn-primary mt-8">
          Back to home
        </Link>
      </div>
    </main>
  );
}
