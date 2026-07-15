"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeroArt, DoctorArt, TelehealthArt, PharmacyArt, LabArt, RadiologyArt,
} from "@/components/Illustrations";

// eHealth hub — telehealth, online doctors, referrals and pharmacy delivery,
// all routing into AfyaYetu's existing verified-provider flows.
export default function EHealthPage() {
  const [onlineDocs, setOnlineDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Filters — eHealth is a self-contained telehealth search you continue from.
  const [specialties, setSpecialties] = useState<{ id: string; name: string }[]>([]);
  const [specialty, setSpecialty] = useState("");
  const [q, setQ] = useState("");
  const [homeVisits, setHomeVisits] = useState(false);

  async function search() {
    setLoading(true);
    const qs = new URLSearchParams({ telemedicine: "1", sort: "rating" });
    if (specialty) qs.set("specialty", specialty);
    if (q.trim()) qs.set("q", q.trim());
    if (homeVisits) qs.set("homeVisits", "1");
    try {
      const d = await (await fetch(`/api/providers?${qs}`)).json();
      setOnlineDocs(d.providers || []);
    } finally { setLoading(false); }
  }

  // ── Facility services filter (ambulance, pharmacy, lab, radiology, DNA…) ──
  const SVC_TYPES = [
    { v: "PHARMACY_DELIVERY", label: "💊 Pharmacy delivery" },
    { v: "LAB_TEST", label: "🧪 Blood test / lab" },
    { v: "RADIOLOGY", label: "🩻 Radiology / imaging" },
    { v: "DNA_TEST", label: "🧬 DNA test" },
    { v: "AMBULANCE", label: "🚑 Ambulance" },
    { v: "PATIENT_TRANSPORT", label: "🚐 Patient transport" },
    { v: "HOME_NURSING", label: "🏠 Home nursing" },
    { v: "CHILDCARE", label: "🧒 Childcare" },
    { v: "AGED_CARE", label: "🧓 Aged care" },
  ];
  const SVC_SORTS = [
    { v: "rating", label: "Top rated" },
    { v: "acceptance", label: "Most reliable" },
    { v: "availability", label: "24/7 first" },
    { v: "distance", label: "Nearest" },
  ];
  const [svcType, setSvcType] = useState("PHARMACY_DELIVERY");
  const [svcSort, setSvcSort] = useState("rating");
  const [svcQ, setSvcQ] = useState("");
  const [svcGeo, setSvcGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [svcProviders, setSvcProviders] = useState<any[]>([]);
  const [svcLoading, setSvcLoading] = useState(true);

  async function searchServices(type = svcType, sort = svcSort, g = svcGeo) {
    setSvcLoading(true);
    const qs = new URLSearchParams({ type, sort });
    if (g) { qs.set("lat", String(g.lat)); qs.set("lng", String(g.lng)); }
    try {
      const d = await (await fetch(`/api/service-providers?${qs}`)).json();
      setSvcProviders(d.providers || []);
    } finally { setSvcLoading(false); }
  }
  function svcNearMe() {
    navigator.geolocation?.getCurrentPosition((pos) => {
      const g = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setSvcGeo(g); setSvcSort("distance"); searchServices(svcType, "distance", g);
    });
  }
  const shownSvc = svcProviders.filter(
    (p) => !svcQ.trim() || `${p.name} ${p.county} ${p.subCounty || ""}`.toLowerCase().includes(svcQ.trim().toLowerCase())
  );

  useEffect(() => {
    fetch("/api/meta").then((r) => r.json()).then((d) => setSpecialties(d.specialties || [])).catch(() => {});
    search();
    searchServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const t = setTimeout(search, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialty, q, homeVisits]);

  const CARDS = [
    {
      art: <TelehealthArt className="h-16 w-16" />, title: "Telehealth appointment",
      desc: "Book a scheduled video or audio consultation with a verified doctor from home.",
      href: "/patient/search?telemedicine=1", cta: "Book telehealth",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "Online doctor now",
      desc: "See which telehealth doctors are online and available for a same-day consultation.",
      href: "/patient/search?telemedicine=1&sort=rating", cta: "See online doctors",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "After-hours doctor",
      desc: "Care that fits around work and school — evening and weekend telehealth GPs.",
      href: "/patient/search?specialty=General Practice&telemedicine=1", cta: "Find after-hours care",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "Specialist referral",
      desc: "Search verified specialists — cardiology, dermatology, paediatrics and more.",
      href: "/patient/search", cta: "Find a specialist",
    },
    {
      art: <LabArt className="h-16 w-16" />, title: "Blood test referral",
      desc: "Order laboratory tests from a verified lab, with home sample collection where offered.",
      href: "/patient/services#LAB_TEST", cta: "Request a lab test",
    },
    {
      art: <RadiologyArt className="h-16 w-16" />, title: "Radiology / imaging",
      desc: "X-ray, ultrasound, CT and MRI referrals to accredited imaging centres near you.",
      href: "/patient/services#RADIOLOGY", cta: "Request imaging",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="card overflow-hidden">
        <div className="grid items-center gap-6 p-6 md:grid-cols-2 md:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pine)]">AfyaYetu eHealth</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--pine-deep)]">
              A doctor in your pocket, wherever you are.
            </h1>
            <p className="mt-3 text-sm text-emerald-950/70">
              Telehealth consultations, online doctors, lab and radiology referrals, and medicines
              delivered to your door — all from verified providers, paid securely with M-Pesa.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/patient/search?telemedicine=1" className="btn-primary text-sm">See online doctors</Link>
              <Link href="#pharmacy" className="btn-ghost text-sm">Order medicine</Link>
            </div>
          </div>
          <HeroArt className="mx-auto w-full max-w-[280px]" />
        </div>
      </div>

      {/* Filterable telehealth search — find and continue to booking from here */}
      <div>
        <h2 className="font-display text-xl font-semibold">Find a telehealth doctor</h2>
        <p className="mt-1 text-sm text-emerald-950/60">Filter online doctors and continue straight to booking.</p>

        <div className="mt-3 grid gap-2 sm:grid-cols-[1.4fr_1fr_auto] sm:items-center">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-950/40">🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name or specialty" className="input !pl-9" aria-label="Search doctors" />
          </div>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="input" aria-label="Filter by specialty">
            <option value="">All specialties</option>
            {specialties.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
          <label className="flex items-center gap-2 whitespace-nowrap px-1 text-sm">
            <input type="checkbox" checked={homeVisits} onChange={(e) => setHomeVisits(e.target.checked)} />
            Home visits
          </label>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-emerald-950/50">Finding doctors…</p>
        ) : onlineDocs.length === 0 ? (
          <div className="card mt-4 p-6 text-center text-sm text-emerald-950/60">
            No telehealth doctors match your filters.{" "}
            <button onClick={() => { setQ(""); setSpecialty(""); setHomeVisits(false); }} className="font-semibold text-[var(--pine)]">Clear filters</button>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {onlineDocs.map((d) => (
              <div key={d.userId} className="card flex flex-col p-4">
                <div className="flex items-center gap-3">
                  {d.photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={d.photoUrl} alt={d.name} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--pine)] text-sm font-bold text-white">
                      {d.name.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{d.name} <span className="text-[var(--pine)]" title="Verified">✓</span></p>
                    <p className="truncate text-xs text-emerald-950/60">{d.specialty} · {d.county}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="chip-time">💻 Telehealth</span>
                  {d.offersHomeVisits && <span className="chip-time">🏠 Home visits</span>}
                  <span className="font-bold text-[var(--gold)]">★ {Number(d.ratingAvg).toFixed(1)}</span>
                </div>
                <p className="mt-2 text-xs text-emerald-950/60">
                  KES {Number(d.telemedicineFee || d.consultationFee).toLocaleString()} video · KES {Number(d.consultationFee).toLocaleString()} in person
                </p>
                <Link href={`/patient/providers/${d.userId}`} className="btn-primary mt-3 text-sm">View &amp; book</Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filterable service-provider search (ambulance, pharmacy, lab, radiology, DNA…) */}
      <div>
        <h2 className="font-display text-xl font-semibold">Find a service provider</h2>
        <p className="mt-1 text-sm text-emerald-950/60">
          Pharmacy, lab, radiology, DNA, ambulance and care services — filter by location, availability and rating.
        </p>

        {/* Service type chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SVC_TYPES.map((t) => (
            <button key={t.v}
              onClick={() => { setSvcType(t.v); searchServices(t.v, svcSort); }}
              className={`badge border transition ${svcType === t.v
                ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters: search + sort (location/availability) + near me */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-950/40">🔍</span>
            <input value={svcQ} onChange={(e) => setSvcQ(e.target.value)}
              placeholder="Search by facility name or location" className="input !py-2 !pl-9 text-sm" aria-label="Search service providers" />
          </div>
          {SVC_SORTS.map((so) => (
            <button key={so.v}
              onClick={() => { setSvcSort(so.v); searchServices(svcType, so.v); }}
              className={`badge border transition ${svcSort === so.v
                ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
              {so.label}
            </button>
          ))}
          <button onClick={svcNearMe} className="badge border border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]">
            📍 Near me
          </button>
        </div>

        {svcLoading ? (
          <p className="mt-4 text-sm text-emerald-950/50">Finding verified providers…</p>
        ) : shownSvc.length === 0 ? (
          <div className="card mt-4 p-6 text-center text-sm text-emerald-950/60">
            No verified providers for this service yet.{" "}
            <Link href={`/patient/services#${svcType}`} className="font-semibold text-[var(--pine)]">Send a request</Link> and a coordinator will assign one.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shownSvc.map((pv) => (
              <div key={pv.userId} className="card flex flex-col p-4">
                <div className="flex items-center gap-3">
                  {pv.photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={pv.photoUrl} alt={pv.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--pine)] text-sm font-bold text-white">
                      {pv.name.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{pv.name} <span className="text-[var(--pine)]" title="Verified">✓</span></p>
                    <p className="truncate text-xs text-emerald-950/60">
                      {pv.county}{pv.subCounty ? `, ${pv.subCounty}` : ""}
                      {pv.distanceKm != null ? ` · ~${pv.distanceKm} km` : ""}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                  {pv.is24Hour && <span className="chip-time">🕐 24/7</span>}
                  <span className="font-bold text-[var(--gold)]">★ {pv.ratingAvg.toFixed(1)}</span>
                  <span className="text-emerald-950/55">· {pv.acceptanceRate}% accept</span>
                </div>
                <Link href={`/patient/services#${svcType}`} className="btn-primary mt-3 text-sm">Request &amp; continue</Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Service grid */}
      <div>
        <h2 className="font-display text-xl font-semibold">eHealth services</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <div key={c.title} className="card flex flex-col p-6">
              <div className="mb-2">{c.art}</div>
              <h3 className="font-display text-lg font-semibold text-[var(--pine-deep)]">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-emerald-950/70">{c.desc}</p>
              <Link href={c.href} className="btn-primary mt-4 text-sm">{c.cta}</Link>
            </div>
          ))}
        </div>
      </div>

      {/* Pharmacy delivery banner */}
      <div id="pharmacy" className="card overflow-hidden">
        <div className="grid items-center gap-6 bg-[var(--sage)]/40 p-6 md:grid-cols-[auto_1fr_auto] md:p-8">
          <PharmacyArt className="mx-auto h-24 w-24" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--pine-deep)]">Pharmacy delivery</h2>
            <p className="mt-1 text-sm text-emerald-950/70">
              Upload your prescription and get your medicines delivered — typically within a few hours
              in major towns. Choose a verified pharmacy, pay with M-Pesa, and track your order.
            </p>
            <p className="mt-2 text-xs font-semibold text-emerald-800">✓ Verified PPB-licensed pharmacies only</p>
          </div>
          <Link href="/patient/services#PHARMACY_DELIVERY" className="btn-primary whitespace-nowrap text-sm">
            Order medicine
          </Link>
        </div>
      </div>
    </div>
  );
}
