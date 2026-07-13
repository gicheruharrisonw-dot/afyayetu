"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Family care: next of kin / emergency contacts + the care recipient from the
// profile. Childcare and aged-care services are requested from Other services.
export default function FamilyCarePage() {
  const [kin, setKin] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);
  const [form, setForm] = useState<any>({ isEmergency: true });
  const [error, setError] = useState("");

  async function load() {
    const [k, m] = await Promise.all([
      (await fetch("/api/next-of-kin")).json(),
      (await fetch("/api/me")).json(),
    ]);
    setKin(k.kin || []);
    setMe(m.user);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/next-of-kin", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not save");
    setForm({ isEmergency: true });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Remove this contact?")) return;
    await fetch("/api/next-of-kin", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  }

  const p = me?.patientProfile || {};
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Family care</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Manage your household&apos;s care — next of kin and emergency contacts. For children, use the dedicated Child &amp; maternal care module.
          Emergency contacts are shared with clinicians and ambulance crews when it matters.
        </p>
      </div>

      {p.careRelationship && (
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Care recipient</p>
          <p className="mt-1 font-display text-lg font-semibold text-[var(--pine-deep)]">
            {p.careRelationship} · {p.careRecipientAge ? `${p.careRecipientAge} years` : "age not set"}
          </p>
          {p.careDiagnosis && <p className="text-sm text-emerald-950/70">{p.careDiagnosis}</p>}
          <p className="mt-2 text-xs text-emerald-950/50">
            Edit under <Link href="/patient/profile" className="font-semibold text-[var(--pine)]">My profile → Care recipient details</Link>.
            For childcare or aged-care support, request a verified provider from{" "}
            <Link href="/patient/services" className="font-semibold text-[var(--pine)]">Other services</Link>.
          </p>
        </div>
      )}

      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={add} className="card space-y-3 p-5">
        <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Add next of kin</p>
        <div className="grid gap-3 md:grid-cols-3">
          <div><label className="label">Full name</label><input required className="input" value={form.fullName || ""} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label className="label">Relationship</label>
            <select className="input" value={form.relationship || ""} onChange={(e) => setForm({ ...form, relationship: e.target.value })} required>
              <option value="" disabled>Select</option>
              {["Spouse", "Parent", "Child", "Sibling", "Guardian", "Caregiver", "Friend", "Other"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div><label className="label">Phone</label><input required className="input" placeholder="07XX XXX XXX" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isEmergency !== false} onChange={(e) => setForm({ ...form, isEmergency: e.target.checked })} />
          Notify in emergencies
        </label>
        <button className="btn-primary !px-5 !py-2 text-sm">Add contact</button>
      </form>

      <div className="space-y-3">
        {kin.length === 0 && <div className="card p-6 text-sm text-emerald-950/60">No next of kin added yet.</div>}
        {kin.map((k) => (
          <div key={k.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{k.fullName} <span className="font-normal text-emerald-950/50">· {k.relationship}</span></p>
              <p className="text-sm text-emerald-950/60">{k.phone}</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/patient/search" className="btn-ghost !px-3 !py-1.5 text-xs">Book appointment</Link>
              <Link href="/patient/services" className="btn-ghost !px-3 !py-1.5 text-xs">Book a service</Link>
              {k.isEmergency && <span className="badge bg-red-100 text-red-800">Emergency contact</span>}
              <button onClick={() => remove(k.id)} className="text-sm font-semibold text-red-700 hover:underline">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
