"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

// Kenya KEPI immunisation schedule (weeks from birth; 39w ≈ 9 months, 78w ≈ 18 months)
const KEPI: { week: number; label: string; vaccines: string }[] = [
  { week: 0, label: "At birth", vaccines: "BCG, OPV 0" },
  { week: 6, label: "6 weeks", vaccines: "OPV 1, DPT-HepB-Hib 1, PCV 1, Rota 1" },
  { week: 10, label: "10 weeks", vaccines: "OPV 2, DPT-HepB-Hib 2, PCV 2, Rota 2" },
  { week: 14, label: "14 weeks", vaccines: "OPV 3, DPT-HepB-Hib 3, PCV 3, IPV" },
  { week: 26, label: "6 months", vaccines: "Vitamin A supplementation" },
  { week: 39, label: "9 months", vaccines: "Measles-Rubella 1, Yellow Fever" },
  { week: 78, label: "18 months", vaccines: "Measles-Rubella 2" },
  { week: 520, label: "10 years", vaccines: "HPV (girls, 2 doses)" },
];

const SPECIALISTS = [
  { label: "Midwifery — pregnancy, birth & postnatal", specialty: "Midwifery" },
  { label: "Maternity — Obstetrics & Gynaecology", specialty: "Obstetrics & Gynaecology" },
  { label: "Paediatrics — child health from birth", specialty: "Paediatrics" },
  { label: "Nutrition — feeding & growth", specialty: "Nutrition & Dietetics" },
];

function ageOf(dob: string) {
  const ms = Date.now() - new Date(dob + "T00:00:00").getTime();
  const weeks = Math.floor(ms / (7 * 86400000));
  if (weeks < 104) return { weeks, text: weeks < 8 ? `${weeks} weeks` : `${Math.floor(weeks / 4.33)} months` };
  return { weeks, text: `${Math.floor(weeks / 52)} years` };
}

export default function ChildcarePage() {
  const [children, setChildren] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [openChild, setOpenChild] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const d = await (await fetch("/api/children")).json();
    setChildren(d.children || []);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/children", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) return setError(d.error || "Could not register child");
    setForm({});
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Child &amp; maternal care</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          From pregnancy to age 18 — register your children, track the KEPI immunisation schedule,
          and book child specialists: midwifery, maternity, paediatrics and nutrition.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {SPECIALISTS.map((s) => (
          <Link key={s.specialty} href={`/patient/search?specialty=${encodeURIComponent(s.specialty)}`}
            className="card p-4 text-sm font-semibold text-[var(--pine-deep)] hover:bg-[var(--sage)]/40">
            {s.label} →
          </Link>
        ))}
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={add} className="card space-y-3 p-5">
        <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Register a child</p>
        <div className="grid gap-3 md:grid-cols-3">
          <div><label className="label">Full name</label><input required className="input" value={form.fullName || ""} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><label className="label">Date of birth</label><input required type="date" className="input" value={form.dateOfBirth || ""} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></div>
          <div><label className="label">Gender</label>
            <select className="input" value={form.gender || ""} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">—</option><option>Female</option><option>Male</option>
            </select>
          </div>
          <div><label className="label">Birth certificate no.</label><input className="input" value={form.birthCertNo || ""} onChange={(e) => setForm({ ...form, birthCertNo: e.target.value })} /></div>
          <div><label className="label">Blood group</label><input className="input" value={form.bloodGroup || ""} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} /></div>
          <div><label className="label">Allergies</label><input className="input" value={form.allergies || ""} onChange={(e) => setForm({ ...form, allergies: e.target.value })} /></div>
        </div>
        <button className="btn-primary !px-5 !py-2 text-sm">Register child</button>
      </form>

      <div className="space-y-3">
        {children.length === 0 && (
          <div className="card p-6 text-sm text-emerald-950/60">
            No children registered yet. Register above to track immunisations and book paediatric care.
          </div>
        )}
        {children.map((c) => {
          const age = ageOf(c.dateOfBirth);
          return (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">{c.fullName}</p>
                  <p className="text-sm text-emerald-950/60">
                    {age.text} old{c.gender ? ` · ${c.gender}` : ""}{c.bloodGroup ? ` · ${c.bloodGroup}` : ""}
                    {c.allergies ? ` · Allergies: ${c.allergies}` : ""}
                  </p>
                </div>
                <button onClick={() => setOpenChild(openChild === c.id ? "" : c.id)} className="btn-ghost !px-4 !py-2 text-sm">
                  {openChild === c.id ? "Hide immunisations" : "Immunisation schedule"}
                </button>
              </div>
              {openChild === c.id && (
                <div className="mt-4 space-y-2">
                  {KEPI.map((k) => {
                    const due = k.week <= age.weeks;
                    return (
                      <div key={k.week} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--msafi)] px-4 py-2.5 text-sm">
                        <span><strong>{k.label}</strong> — {k.vaccines}</span>
                        <span className={`badge ${due ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`}>
                          {due ? "Due — book a vaccination visit" : "Upcoming"}
                        </span>
                      </div>
                    );
                  })}
                  <Link href={`/patient/search?specialty=Paediatrics`} className="btn-primary mt-2 inline-flex text-sm">
                    Book a paediatric / vaccination visit
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
