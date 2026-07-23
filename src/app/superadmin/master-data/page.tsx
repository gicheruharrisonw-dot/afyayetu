"use client";
import { useEffect, useState } from "react";

export default function MasterDataPage() {
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [counties, setCounties] = useState<any[]>([]);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [sp, meta] = await Promise.all([
        (await fetch("/api/admin/specialties")).json(),
        (await fetch("/api/meta")).json(),
      ]);
      setSpecialties(sp.specialties || []);
      setCounties(meta.counties || []);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setError(""); setMsg("");
    const res = await fetch("/api/admin/specialties", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newName }),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not add");
    setNewName(""); setMsg("Specialty added."); load();
  }

  async function rename(id: string, name: string) {
    setError(""); setMsg("");
    const res = await fetch("/api/admin/specialties", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name }),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not rename");
    setEditing(null); setMsg("Specialty renamed."); load();
  }

  async function remove(id: string, name: string, inUse: number) {
    if (inUse > 0) { setError(`"${name}" is used by ${inUse} practitioner(s) — reassign them first.`); return; }
    if (!confirm(`Delete "${name}"?`)) return;
    setError(""); setMsg("");
    const res = await fetch("/api/admin/specialties", {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not delete");
    setMsg("Specialty deleted."); load();
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading master data…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Master data</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Reference data used across AfyaYetu — medical specialties and the 47 counties. Changes are audit-logged.
        </p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {msg && <div className="card border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{msg}</div>}

      {/* Specialties */}
      <div className="card p-6">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">Medical specialties ({specialties.length})</p>
        <p className="mt-1 text-sm text-emerald-950/60">Powers provider search filters and registration. Renaming updates every practitioner using it.</p>
        <form onSubmit={add} className="mt-4 flex flex-wrap gap-2">
          <input className="input flex-1" placeholder="Add a specialty (e.g. Endocrinology)" value={newName} onChange={(e) => setNewName(e.target.value)} required />
          <button className="btn-primary text-sm">Add specialty</button>
        </form>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Specialty</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">In use</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Actions</th>
              </tr>
            </thead>
            <tbody>
              {specialties.map((s) => (
                <tr key={s.id} className="border-t border-emerald-900/5">
                  <td className="px-4 py-3">
                    {editing && editing.id === s.id ? (
                      <input className="input !py-1.5" value={editing.name} onChange={(e) => setEditing({ id: s.id, name: e.target.value })} />
                    ) : <span className="font-medium">{s.name}</span>}
                  </td>
                  <td className="px-4 py-3 text-emerald-950/60">{s.inUse} provider{s.inUse === 1 ? "" : "s"}</td>
                  <td className="px-4 py-3">
                    {editing && editing.id === s.id ? (
                      <div className="flex gap-2">
                        <button onClick={() => rename(s.id, editing.name)} className="text-xs font-semibold text-[var(--pine)]">Save</button>
                        <button onClick={() => setEditing(null)} className="text-xs text-emerald-950/50">Cancel</button>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <button onClick={() => setEditing({ id: s.id, name: s.name })} className="text-xs font-semibold text-[var(--pine)]">Rename</button>
                        <button onClick={() => remove(s.id, s.name, s.inUse)} className={`text-xs font-semibold ${s.inUse > 0 ? "text-emerald-950/30" : "text-red-700 hover:underline"}`}>Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Counties */}
      <div className="card p-6">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">Counties ({counties.length})</p>
        <p className="mt-1 text-sm text-emerald-950/60">Kenya&apos;s 47 counties — used for location filters and provider registration.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {counties.map((c) => (
            <span key={c.id} className="badge bg-[var(--sage)] text-emerald-950/70">{c.name}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
