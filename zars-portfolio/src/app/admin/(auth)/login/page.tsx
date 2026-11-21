import type { Metadata } from "next";
import { Logo } from "@/components/ui/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-obsidian p-12 lg:flex lg:flex-col">
        <div aria-hidden className="absolute inset-0 bg-grid bg-[size:40px_40px] mask-radial" />
        <div aria-hidden className="absolute -left-20 bottom-10 h-80 w-80 rounded-full bg-accent/15 blur-[100px]" />
        <Logo className="relative" href="/" />
        <div className="relative mt-auto max-w-md">
          <pre className="glass overflow-hidden rounded-xl p-5 font-mono text-xs leading-6 text-slate-400">
            <span className="text-slate-600">$</span> ssh admin@zars.my.id{"\n"}
            <span className="text-accent2">✔</span> connection established{"\n"}
            <span className="text-accent2">✔</span> jwt · http-only · sameSite=lax{"\n"}
            <span className="text-accent">→</span> awaiting credentials<span className="animate-pulse">_</span>
          </pre>
          <p className="mt-6 text-sm text-slate-500">Content management for projects, skills, experience, and messages.</p>
        </div>
      </section>

      <section className="flex items-center justify-center bg-crisp px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <span className="inline-flex rounded-lg bg-obsidian px-3 py-2">
              <Logo href="/" />
            </span>
          </div>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight text-slate-900 lg:mt-0">Masuk ke Admin Panel</h1>
          <p className="mt-1.5 text-sm text-slate-500">Gunakan akun admin yang dibuat oleh seed.</p>
          <LoginForm from={from ?? ""} />
        </div>
      </section>
    </main>
  );
}
