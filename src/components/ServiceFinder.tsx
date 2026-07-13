"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const POPULAR = [
  "General Practice", "Paediatrics", "Obstetrics & Gynaecology", "Dentistry",
  "Cardiology", "Clinical Psychology", "Dermatology", "Nutrition & Dietetics",
];

// Australia-style "Service Finder": pick a service + county, jump into search.
export default function ServiceFinder() {
  const router = useRouter();
  const [counties, setCounties] = useState<{ id: number; name: string }[]>([]);
  const [service, setService] = useState("General Practice");
  const [county, setCounty] = useState("");

  useEffect(() => {
    fetch("/api/meta").then((r) => r.json()).then((d) => setCounties(d.counties || [])).catch(() => {});
  }, []);

  function find(e: React.FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (service) qs.set("specialty", service);
    if (county) qs.set("county", county);
    router.push(`/patient/search?${qs.toString()}`);
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <div className="card p-6 md:p-8">
        <h2 className="font-display text-2xl font-semibold text-[var(--pine-deep)]">Service Finder</h2>
        <p className="mt-1 text-sm text-emerald-950/60">
          Kenya&apos;s directory of verified healthcare professionals and services — search by what you
          need and where you are.
        </p>
        <form onSubmit={find} className="mt-5 grid gap-3 md:grid-cols-[2fr_2fr_auto]">
          <div>
            <label className="label" htmlFor="sf-service">Service</label>
            <select id="sf-service" className="input" value={service} onChange={(e) => setService(e.target.value)}>
              {POPULAR.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="sf-county">County</label>
            <select id="sf-county" className="input" value={county} onChange={(e) => setCounty(e.target.value)}>
              <option value="">Anywhere in Kenya</option>
              {counties.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary h-[46px] w-full md:w-auto md:px-8">Search</button>
          </div>
        </form>
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Popular services</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR.map((s) => (
              <button key={s} onClick={() => setService(s)}
                className={`badge border transition ${service === s
                  ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                  : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
