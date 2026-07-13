"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Leaflet touches window — only load on the client, when the user asks for the map.
const ProviderMap = dynamic(() => import("@/components/ProviderMap"), { ssr: false });

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "rating", label: "Highest rating" },
  { value: "reviews", label: "Most reviews" },
  { value: "acceptance", label: "Highest acceptance rate" },
  { value: "reliability", label: "Lowest cancellation rate" },
  { value: "distance", label: "Nearest to me" },
  { value: "fee", label: "Lowest fee" },
];

export default function FindCarePage() {
  const [counties, setCounties] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // filter state
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [county, setCounty] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [minAcceptance, setMinAcceptance] = useState(0);
  const [maxCancellation, setMaxCancellation] = useState(0);
  const [telemedicine, setTelemedicine] = useState(false);
  const [homeVisits, setHomeVisits] = useState(false);
  const [sort, setSort] = useState("rating");

  // location + view
  const [view, setView] = useState<"list" | "map">("list");
  const [nearMe, setNearMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const buildParams = () => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (specialty && specialty !== "All") sp.set("specialty", specialty);
    if (county && county !== "All") sp.set("county", county);
    if (maxFee) sp.set("maxFee", maxFee);
    if (minRating) sp.set("minRating", String(minRating));
    if (minAcceptance) sp.set("minAcceptance", String(minAcceptance));
    if (maxCancellation) sp.set("maxCancellation", String(maxCancellation));
    if (telemedicine) sp.set("telemedicine", "1");
    if (homeVisits) sp.set("homeVisits", "1");
    if (sort) sp.set("sort", sort);
    if (nearMe) { sp.set("lat", String(nearMe.lat)); sp.set("lng", String(nearMe.lng)); }
    return sp;
  };

  async function search() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/providers?${buildParams().toString()}`);
      if (!res.ok) throw new Error("Could not load providers");
      const data = await res.json();
      setProviders(data.providers || []);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function bootstrap() {
      const urlSpec = new URLSearchParams(window.location.search).get("specialty");
      if (urlSpec) setSpecialty(urlSpec);
      const meta = await (await fetch("/api/meta")).json();
      setCounties(meta.counties || []);
      setSpecialties(meta.specialties || []);
      await search();
    }
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-search when sort or geo changes so results reflect the new order immediately.
  useEffect(() => {
    if (counties.length) search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, nearMe, specialty]);

  function useMyLocation() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location. Pick a county below instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setNearMe({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSort("distance");
      },
      (err) => {
        setLocating(false);
        setLocationError(err.message || "Could not get your location — pick a county instead.");
      },
      { timeout: 10_000, maximumAge: 60_000 }
    );
  }

  const pinnedCount = useMemo(() => providers.filter((p) => p.lat != null).length, [providers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Find care</h1>
          <p className="mt-1 text-sm text-emerald-950/60">
            Search verified practitioners by rating, reliability, or how close they are to you.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["🧒 Child specialists", "Paediatrics"],
              ["🤰 Midwifery", "Midwifery"],
              ["🏥 Maternity (Obs & Gynae)", "Obstetrics & Gynaecology"],
              ["🧓 Aged care doctors", "Internal Medicine"],
              ["🩺 All specialties", ""],
            ].map(([label, spec]) => (
              <button key={label} type="button" onClick={() => setSpecialty(spec)}
                className={`badge border transition ${specialty === spec && (spec !== "" || specialty === "")
                  ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                  : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
                {label}
              </button>
            ))}
            <a href="/patient/services" className="badge border border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]">
              🏠 Aged-care &amp; nursing services →
            </a>
          </div>
        </div>
        <div className="flex gap-2" role="tablist" aria-label="View mode">
          <button
            role="tab"
            aria-selected={view === "list"}
            onClick={() => setView("list")}
            className={view === "list" ? "btn-primary !px-4 !py-2 text-sm" : "btn-ghost !px-4 !py-2 text-sm"}
          >
            List
          </button>
          <button
            role="tab"
            aria-selected={view === "map"}
            onClick={() => setView("map")}
            className={view === "map" ? "btn-primary !px-4 !py-2 text-sm" : "btn-ghost !px-4 !py-2 text-sm"}
          >
            Map
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); search(); }}
        className="card space-y-4 p-5"
      >
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="label" htmlFor="q">Search</label>
            <input id="q" className="input" placeholder="Symptom, disease, doctor name…"
              value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="sp">Specialty</label>
            <select id="sp" className="input" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option value="">All specialties</option>
              {specialties.map((s) => <option key={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="co">County</label>
            <select id="co" className="input" value={county} onChange={(e) => setCounty(e.target.value)}>
              <option value="">All counties</option>
              {counties.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <label className="label" htmlFor="mf">Max fee (KES)</label>
            <input id="mf" type="number" min={0} className="input" placeholder="Any"
              value={maxFee} onChange={(e) => setMaxFee(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="mr">Minimum rating</label>
            <select id="mr" className="input" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              <option value={0}>Any</option>
              <option value={3}>★ 3.0 and up</option>
              <option value={4}>★ 4.0 and up</option>
              <option value={4.5}>★ 4.5 and up</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="ma">Min acceptance rate</label>
            <select id="ma" className="input" value={minAcceptance} onChange={(e) => setMinAcceptance(Number(e.target.value))}>
              <option value={0}>Any</option>
              <option value={70}>70%+</option>
              <option value={85}>85%+</option>
              <option value={95}>95%+</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="mc">Max cancellation rate</label>
            <select id="mc" className="input" value={maxCancellation} onChange={(e) => setMaxCancellation(Number(e.target.value))}>
              <option value={0}>Any</option>
              <option value={20}>Under 20%</option>
              <option value={10}>Under 10%</option>
              <option value={5}>Under 5%</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={telemedicine} onChange={(e) => setTelemedicine(e.target.checked)} />
            Telemedicine
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={homeVisits} onChange={(e) => setHomeVisits(e.target.checked)} />
            Home visits
          </label>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50" htmlFor="sort">Sort by</label>
            <select id="sort" className="input !py-2 !text-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {nearMe && (
              <span className="badge bg-emerald-100 text-emerald-800">
                📍 Sorting by distance from your location
              </span>
            )}
            <button type="button" onClick={useMyLocation} className="btn-ghost !py-2 !px-4 text-sm">
              {locating ? "Getting location…" : nearMe ? "Refresh location" : "Use my location"}
            </button>
            <button type="submit" className="btn-primary !py-2 !px-6 text-sm">Search</button>
          </div>
        </div>
        {locationError && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{locationError}</p>
        )}
      </form>

      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading && <p className="text-sm text-emerald-950/60">Searching…</p>}

      {!loading && providers.length === 0 && !error && (
        <div className="card p-10 text-center">
          <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No matches</p>
          <p className="mt-1 text-sm text-emerald-950/60">
            Try clearing a filter or relaxing the rating and rate thresholds.
          </p>
        </div>
      )}

      {!loading && providers.length > 0 && view === "map" && (
        <ProviderMap providers={providers} center={nearMe} />
      )}

      {!loading && providers.length > 0 && view === "list" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {providers.map((p) => (
            <div key={p.userId} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">
                    {p.name}
                  </p>
                  <p className="text-sm text-emerald-950/60">
                    {p.category} · {p.specialty}
                  </p>
                  <p className="mt-1 text-xs text-emerald-950/50">
                    {p.county} County{p.distanceKm != null ? ` · ${p.distanceKm} km from you` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-base font-bold text-[var(--pine)]">
                    KES {p.consultationFee.toLocaleString()}
                  </p>
                  <p className="text-xs text-emerald-950/50">per session</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="badge bg-emerald-50 text-emerald-800">★ {p.ratingAvg.toFixed(1)}</span>
                <span className="text-xs text-emerald-950/50">({p.ratingCount} review{p.ratingCount === 1 ? "" : "s"})</span>
                <span className="badge bg-blue-50 text-blue-800">Accepts {p.acceptanceRate}%</span>
                <span className={`badge ${p.cancellationRate <= 10 ? "bg-emerald-50 text-emerald-800" : p.cancellationRate <= 25 ? "bg-amber-50 text-amber-800" : "bg-red-50 text-red-800"}`}>
                  Cancels {p.cancellationRate}%
                </span>
                <span className="text-xs text-emerald-950/50">· {p.yearsExperience} yrs</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {p.offersTelemedicine && <span className="badge bg-indigo-50 text-indigo-800">Telemedicine</span>}
                {p.offersHomeVisits && <span className="badge bg-amber-50 text-amber-800">Home visits</span>}
                {p.languages && <span className="text-xs text-emerald-950/60">· {p.languages}</span>}
              </div>

              {p.reviewsPreview && p.reviewsPreview.length > 0 && (
                <div className="mt-3 rounded-xl bg-[var(--msafi)] p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Recent review</p>
                  <p className="mt-1 italic text-emerald-950/70">
                    “{(p.reviewsPreview[0].comment || "No comment").slice(0, 140)}”
                  </p>
                  <p className="text-xs text-emerald-950/50">
                    ★ {p.reviewsPreview[0].rating} — {p.reviewsPreview[0].reviewer}
                  </p>
                </div>
              )}

              <div className="mt-4">
                <Link href={`/patient/providers/${p.userId}`} className="btn-primary !px-4 !py-2 text-sm">
                  View &amp; book
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "map" && pinnedCount < providers.length && (
        <p className="text-xs text-emerald-950/50">
          {providers.length - pinnedCount} provider(s) without mapped coordinates — refine your search
          if you rely on locations only.
        </p>
      )}
    </div>
  );
}
