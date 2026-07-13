"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Login failed");
    router.push(data.redirect);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--pine-deep)] px-4">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 block text-center font-display text-3xl font-bold text-white">
          AfyaYetu
        </Link>
        <div className="card p-8">
          <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-emerald-950/60">Sign in to manage your health, bookings and records.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          </form>
          <p className="mt-4 text-center text-sm text-emerald-950/60">
            New here? <Link className="font-semibold text-[var(--pine)]" href="/register">Create an account</Link>
          </p>
        </div>
        <div className="card mt-4 p-4 text-xs text-emerald-950/70">
          <p className="mb-1 font-bold uppercase tracking-wide">Demo accounts (password: Afya@2026)</p>
          <p>patient@demo.co.ke · amina@demo.co.ke (doctor) · admin@afyayetu.co.ke · superadmin@afyayetu.co.ke</p>
        </div>
      </div>
    </main>
  );
}
