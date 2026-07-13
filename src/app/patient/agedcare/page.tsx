"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Aged-care module: register elders you care for, then book doctors,
// home nursing and aged-care support on their behalf.
export default function AgedCarePage() {
  const [elders, setElders] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState("");

  async function load() {
    const d = await (await fetch("/api/elders")).json();
    setElders(d.elders || []);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/elders", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not register");
    setForm({});
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Aged care</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Register the elders you care for, then book doctor visits, home nursing and daily-living
          support on their behalf — chronic disease care, dementia support, live-in caregivers and
          palliative care from verified providers.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Link href="/patient/search?specialty=Internal%20Medicine" className="card p-4 text-sm font-semibold text-[var(--pine-deep)] hover:bg-[var(--sage)]/40">
          Book a doctor — chronic disease review →
        </Link>
        <Link href="/patient/services" className="card p-4 text-sm font-semibold text-[var(--pine-deep)] hover:bg-[var(--sage)]/40">
          Book home nursing at their home →
        </Link>
        <Link href="/patient/services" className="card p-4 text-sm font-semibold text-[var(--pine-deep)] hover:bg-[var(--sage)]/40">
          Request aged-care support (daily living, live-in) →
        </Link>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={add} className="card space-y-3 p-5">
        <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Register an elder</p>
        <div className="grid gap-3 md:grid-cols-3">
          <div><label className="label">Full name</label><input required className="input" value={form.fullName || ""} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label className="label">Date of birth</label><input type="date" className="input" value={form.dateOfBirth || ""} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></div>
          <div><label className="label">Mobility</label>
            <select className="input" value={form.mobility || ""} onChange={(e) => setForm({ ...form, mobility: e.target.value })}>
              <option value="">—</option>
              {["Independent", "Walking aid", "Wheelchair", "Bedridden"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="md:col-span-2"><label className="label">Conditions (chronic diseases, dementia…)</label><input className="input" value={form.conditions || ""} onChange={(e) => setForm({ ...form, conditions: e.target.value })} /></div>
          <div><label className="label">Blood group</label><input className="input" value={form.bloodGroup || ""} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} /></div>
        </div>
        <button className="btn-primary !px-5 !py-2 text-sm">Register elder</button>
      </form>

      <div className="space-y-3">
        {elders.length === 0 && (
          <div className="card p-6 text-sm text-emerald-950/60">No elders registered yet.</div>
        )}
        {elders.map((el) => (
          <div key={el.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">{el.fullName}</p>
                <p className="text-sm text-emerald-950/60">
                  {el.dateOfBirth ? `Born ${new Date(el.dateOfBirth).toLocaleDateString()} · ` : ""}
                  {el.mobility ? `${el.mobility} · ` : ""}{el.conditions || "No conditions recorded"}
                  {el.bloodGroup ? ` · ${el.bloodGroup}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/patient/search" className="btn-primary !px-4 !py-2 text-sm">Book appointment</Link>
                <Link href="/patient/services" className="btn-ghost !px-4 !py-2 text-sm">Book home nursing</Link>
              </div>
            </div>
            <p className="mt-2 text-xs text-emerald-950/50">
              When booking, pick “{el.fullName} (Elder)” under “Who is this appointment for?”.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
