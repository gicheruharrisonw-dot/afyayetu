"use client";
import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "@/components/Shell";
import { AmbulanceArt, PharmacyArt, LabArt, RadiologyArt } from "@/components/Illustrations";

type Svc = {
  type: string; icon: string; title: string; desc: string; note: string;
  fields: string[]; accent: string; art?: React.ReactNode;
};

const SERVICES: Svc[] = [
  { type: "AMBULANCE", icon: "🚑", title: "Ambulance hire", accent: "#bb0000",
    art: <AmbulanceArt className="h-16 w-16" />,
    desc: "Emergency and scheduled ambulance transfers — basic and advanced life support vehicles with trained crews.",
    note: "Life-threatening emergency? Call 999/112 first — this form is for scheduled or non-critical transfers.",
    fields: ["pickup", "dropoff", "date", "time"] },
  { type: "PATIENT_TRANSPORT", icon: "🚐", title: "Patient transport hire", accent: "#f0b429",
    art: <AmbulanceArt className="h-16 w-16" />,
    desc: "Non-emergency medical shuttles — wheelchair-accessible vans, oxygen-equipped vehicles, hospital transfer runs.",
    note: "Ideal for dialysis runs, clinic visits, discharge pick-ups and cross-county transfers.",
    fields: ["pickup", "dropoff", "date", "time"] },
  { type: "CHILDCARE", icon: "🧒", title: "Childcare support", accent: "#2563eb",
    desc: "Child health services at home or in centres — newborn care, growth monitoring, vaccination visits, developmental support for ages 0–18.",
    note: "Include your child's age and needs; only verified childcare and home-care providers are shown.",
    fields: ["date"] },
  { type: "AGED_CARE", icon: "🧓", title: "Aged care support", accent: "#7c3aed",
    desc: "Elderly care at home or in nursing homes — daily living assistance, dementia support, chronic disease care, live-in caregivers, palliative care.",
    note: "Describe the level of care (hourly, daily, live-in) and any conditions like dementia or limited mobility.",
    fields: ["date"] },
  { type: "HOME_NURSING", icon: "🏠", title: "Home care nursing", accent: "#006b3f",
    desc: "Skilled nurses and caregivers at home — wound care, IV therapy, elderly care, post-surgical support, palliative care.",
    note: "Describe the care needed and preferred schedule; a coordinator matches you with a verified nurse.",
    fields: ["date"] },
  { type: "PHARMACY_DELIVERY", icon: "💊", title: "Pharmacy delivery", accent: "#f0b429",
    art: <PharmacyArt className="h-16 w-16" />,
    desc: "Upload your prescription and get medicines delivered to your door from a verified PPB-licensed pharmacy.",
    note: "Attach a clear photo or PDF of your prescription. The pharmacy confirms stock and price before dispatch.",
    fields: ["prescription", "dropoff"] },
  { type: "LAB_TEST", icon: "🧪", title: "Blood test / lab referral", accent: "#0e5748",
    art: <LabArt className="h-16 w-16" />,
    desc: "Order laboratory investigations from a verified lab — many offer home sample collection.",
    note: "List the tests requested (or attach a lab request form under details).",
    fields: ["date"] },
  { type: "RADIOLOGY", icon: "🩻", title: "Radiology / imaging", accent: "#0b0b0b",
    art: <RadiologyArt className="h-16 w-16" />,
    desc: "X-ray, ultrasound, CT and MRI at accredited imaging centres near you.",
    note: "Describe the scan requested and the referring doctor, if any.",
    fields: ["date"] },
  { type: "DNA_TEST", icon: "🧬", title: "DNA test", accent: "#7c3aed",
    art: <LabArt className="h-16 w-16" />,
    desc: "Paternity, maternity, sibling and ancestry DNA testing at accredited laboratories — with home sample collection where offered.",
    note: "For legal/court DNA cases, mention it in details so the lab follows chain-of-custody. Results are confidential.",
    fields: ["date"] },
];

const SORTS = [
  { v: "rating", label: "Top rated" },
  { v: "acceptance", label: "Most reliable" },
  { v: "availability", label: "24/7 first" },
  { v: "distance", label: "Nearest" },
];

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export default function OtherServicesPage() {
  const [open, setOpen] = useState("");
  const [form, setForm] = useState<any>({});
  const [providers, setProviders] = useState<any[]>([]);
  const [loadingProv, setLoadingProv] = useState(false);
  const [provSort, setProvSort] = useState("rating");
  const [chosen, setChosen] = useState("");
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);
  const [family, setFamily] = useState<string[]>([]);
  const [forMember, setForMember] = useState("");
  const [rxUploading, setRxUploading] = useState(false);
  const [rxName, setRxName] = useState("");
  const [requests, setRequests] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");           // gallery search
  const [provQ, setProvQ] = useState("");   // provider search within a service
  const panelRef = useRef<HTMLDivElement>(null);

  const active = SERVICES.find((s) => s.type === open);
  const shownServices = SERVICES.filter(
    (s) => !q.trim() || `${s.title} ${s.desc} ${s.type}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const shownProviders = providers.filter(
    (p) => !provQ.trim() || `${p.name} ${p.county} ${p.subCounty || ""}`.toLowerCase().includes(provQ.trim().toLowerCase())
  );

  async function uploadPrescription(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    setRxUploading(true); setError("");
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("kind", "secure");
      const up = await (await fetch("/api/upload", { method: "POST", body: fd })).json();
      if (!up.key) throw new Error(up.error || "Upload failed");
      setForm((f: any) => ({ ...f, prescriptionKey: up.key })); setRxName(up.fileName || file.name);
    } catch (err: any) { setError(err.message); } finally { setRxUploading(false); }
  }

  async function loadProviders(type: string, sort = provSort, g = geo) {
    setLoadingProv(true);
    const qs = new URLSearchParams({ type, sort });
    if (g) { qs.set("lat", String(g.lat)); qs.set("lng", String(g.lng)); }
    try {
      const d = await (await fetch("/api/service-providers?" + qs)).json();
      setProviders(d.providers || []);
    } finally { setLoadingProv(false); }
  }

  function nearMe(type: string) {
    navigator.geolocation?.getCurrentPosition((pos) => {
      const g = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setGeo(g); setProvSort("distance"); loadProviders(type, "distance", g);
    });
  }

  function openService(type: string) {
    setOpen(type); setForm({}); setChosen(""); setForMember(""); setRxName(""); setMsg("");
    loadProviders(type, provSort);
    setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  async function load() {
    const d = await (await fetch("/api/service-requests")).json();
    setRequests(d.requests || []);
  }

  useEffect(() => {
    (async () => {
      try {
        const [k, ch, el] = await Promise.all([
          (await fetch("/api/next-of-kin")).json(),
          (await fetch("/api/children")).json(),
          (await fetch("/api/elders")).json(),
        ]);
        setFamily([
          ...(ch.children || []).map((c: any) => `${c.fullName} (Child)`),
          ...(el.elders || []).map((e2: any) => `${e2.fullName} (Elder)`),
          ...(k.kin || []).map((n: any) => `${n.fullName} (${n.relationship})`),
        ]);
      } catch {}
    })();
    load();
    const h = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (h && SERVICES.some((s) => s.type === h)) openService(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<any>) => setForm((f: any) => ({ ...f, [k]: e.target.value }));

  async function submit(type: string) {
    setError(""); setMsg(""); setBusy(true);
    const res = await fetch("/api/service-requests", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, type, facilityId: chosen || null, forMember: forMember || null }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not send request");
    setMsg("Request sent — an AfyaYetu coordinator will call you shortly to confirm details and pricing.");
    setOpen(""); setForm({}); setChosen("");
    load();
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-semibold">Other services</h1>
        <p className="mt-1 max-w-2xl text-sm text-emerald-950/60">
          Beyond clinic visits — ambulance, transport, home nursing, childcare, aged care, pharmacy
          delivery, lab, radiology and DNA testing across Kenya.
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[var(--sage)]/70 px-4 py-1.5 text-xs font-semibold text-emerald-950/80">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--pine)] text-[10px] text-white">✓</span>
          Every provider is admin-verified — licence &amp; credentials checked before they can accept requests
        </div>
      </div>

      {msg && <div className="card border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{msg}</div>}
      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {/* Search services */}
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-emerald-950/40">🔍</span>
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search services — ambulance, pharmacy, lab, DNA…"
          className="input !pl-11"
          aria-label="Search services"
        />
      </div>

      {/* Service gallery */}
      {shownServices.length === 0 && (
        <div className="card p-6 text-center text-sm text-emerald-950/60">
          No service matches “{q}”. <button onClick={() => setQ("")} className="font-semibold text-[var(--pine)]">Clear search</button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shownServices.map((s) => {
          const selected = open === s.type;
          return (
            <button
              key={s.type} id={s.type}
              onClick={() => (selected ? setOpen("") : openService(s.type))}
              className={`group card scroll-mt-24 overflow-hidden p-0 text-left transition hover:shadow-md ${
                selected ? "ring-2 ring-[var(--pine)]" : ""
              }`}
            >
              <div className="flex items-center justify-between px-5 pt-5" style={{ color: s.accent }}>
                {s.art ? <div>{s.art}</div> : <span className="text-4xl">{s.icon}</span>}
                <span className="rounded-full px-3 py-1 text-xs font-bold"
                  style={{ background: `${s.accent}1a`, color: s.accent }}>
                  {selected ? "Selected" : "Request"}
                </span>
              </div>
              <div className="px-5 pb-5 pt-3">
                <h2 className="font-display text-lg font-semibold text-[var(--pine-deep)]">{s.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-emerald-950/65">{s.desc}</p>
              </div>
              <div className="h-1.5 w-full" style={{ background: s.accent }} />
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      {active && (
        <div ref={panelRef} className="card scroll-mt-24 overflow-hidden">
          <div className="flex flex-wrap items-center gap-4 p-6" style={{ background: `${active.accent}0f` }}>
            {active.art ? <div>{active.art}</div> : <span className="text-4xl">{active.icon}</span>}
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-semibold text-[var(--pine-deep)]">{active.title}</h2>
              <p className="text-sm text-emerald-950/60">{active.note}</p>
            </div>
            <button onClick={() => setOpen("")} className="btn-ghost !px-4 !py-2 text-sm">Close</button>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Provider picker */}
            <div>
              <p className="mb-3 font-display text-lg font-semibold text-[var(--pine-deep)]">Choose a verified provider</p>
              <div className="mb-3 space-y-2">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-950/40">🔍</span>
                  <input value={provQ} onChange={(e) => setProvQ(e.target.value)}
                    placeholder="Search by facility name or location"
                    className="input !py-2 !pl-9 text-sm" aria-label="Search providers" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SORTS.map((so) => (
                    <button key={so.v}
                      onClick={() => { setProvSort(so.v); loadProviders(active.type, so.v); }}
                      className={`badge border transition ${provSort === so.v
                        ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                        : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
                      {so.label}
                    </button>
                  ))}
                  <button onClick={() => nearMe(active.type)} className="badge border border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]">
                    📍 Near me
                  </button>
                </div>
              </div>

              {loadingProv ? (
                <p className="text-sm text-emerald-950/50">Finding verified providers…</p>
              ) : providers.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No verified providers for this service yet — send the request and an AfyaYetu coordinator
                  will assign one for you.
                </div>
              ) : shownProviders.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No provider matches “{provQ}”. <button onClick={() => setProvQ("")} className="font-semibold text-amber-900 underline">Clear</button>
                </div>
              ) : (
                <div className="grid max-h-[420px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {shownProviders.map((pv) => {
                    const sel = chosen === pv.userId;
                    return (
                      <button key={pv.userId} onClick={() => setChosen(pv.userId)}
                        className={`flex flex-col gap-2 rounded-2xl border p-4 text-left transition ${
                          sel ? "border-[var(--pine)] bg-[var(--sage)]/40 ring-1 ring-[var(--pine)]"
                              : "border-emerald-900/10 bg-white hover:border-[var(--pine)]/40 hover:bg-[var(--sage)]/20"}`}>
                        <div className="flex items-center gap-3">
                          {pv.photoUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={pv.photoUrl} alt={pv.name} className="h-11 w-11 shrink-0 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                              style={{ background: active.accent }}>{initials(pv.name)}</span>
                          )}
                          <div className="min-w-0">
                            <p className="flex items-center gap-1 truncate font-semibold text-emerald-950">
                              {pv.name}
                              <span className="text-[var(--pine)]" title="Verified">✓</span>
                            </p>
                            <p className="truncate text-xs text-emerald-950/55">
                              {pv.county}{pv.subCounty ? `, ${pv.subCounty}` : ""}
                              {pv.distanceKm != null ? ` · ~${pv.distanceKm} km` : ""}
                            </p>
                          </div>
                          {sel && <span className="ml-auto text-[var(--pine)]">●</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {pv.is24Hour && <span className="badge bg-emerald-100 text-emerald-800">24/7</span>}
                          <span className="font-bold text-[var(--gold)]">★ {pv.ratingAvg.toFixed(1)}</span>
                          <span className="text-emerald-950/55">· {pv.acceptanceRate}% accept</span>
                          {pv.completedJobs > 0 && <span className="text-emerald-950/55">· {pv.completedJobs} done</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Request form */}
            <div className="rounded-2xl bg-[var(--msafi)] p-5">
              <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Request details</p>

              {active.fields.includes("prescription") && (
                <div className="mt-3">
                  <label className="label">Prescription (photo or PDF)</label>
                  <label className={`inline-flex cursor-pointer ${rxUploading ? "opacity-60" : ""}`}>
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden" onChange={uploadPrescription} disabled={rxUploading} />
                    <span className="btn-ghost !px-4 !py-2 text-sm">{rxUploading ? "Uploading…" : rxName ? "Replace prescription" : "Upload prescription"}</span>
                  </label>
                  {rxName && <span className="ml-2 text-xs font-semibold text-emerald-800">✓ {rxName}</span>}
                </div>
              )}
              {active.fields.includes("pickup") && (
                <div className="mt-3"><label className="label">Pick-up location</label><input className="input" onChange={set("pickup")} placeholder="e.g. Utawala, Nairobi" /></div>
              )}
              {active.fields.includes("dropoff") && (
                <div className="mt-3"><label className="label">Destination / delivery address</label><input className="input" onChange={set("dropoff")} placeholder="e.g. Kilimani, Nairobi" /></div>
              )}
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {active.fields.includes("date") && (
                  <div><label className="label">Date needed</label><input type="date" className="input" onChange={set("date")} /></div>
                )}
                {active.fields.includes("time") && (
                  <div><label className="label">Time</label><input type="time" className="input" onChange={set("time")} /></div>
                )}
              </div>
              <div className="mt-3"><label className="label">Who is this service for?</label>
                <select className="input" value={forMember} onChange={(e) => setForMember(e.target.value)}>
                  <option value="">Myself</option>
                  {family.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="mt-3"><label className="label">Details</label>
                <textarea className="input min-h-[80px]" onChange={set("details")}
                  placeholder={active.type === "HOME_NURSING" ? "Care needed, patient condition, how often…"
                    : active.type === "LAB_TEST" ? "Tests requested, referring doctor…"
                    : "Anything the provider should know…"} />
              </div>
              <div className="mt-3"><label className="label">Phone (for the coordinator to call)</label><input className="input" onChange={set("phone")} placeholder="07XX XXX XXX" /></div>

              {chosen
                ? <p className="mt-3 text-xs font-semibold text-emerald-800">✓ Sending to {providers.find((p) => p.userId === chosen)?.name}</p>
                : <p className="mt-3 text-xs text-emerald-950/50">No provider picked — a coordinator will assign the best match.</p>}

              <button onClick={() => submit(active.type)} disabled={busy} className="btn-primary mt-4 w-full">
                {busy ? "Sending…" : "Send request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Your requests */}
      <div>
        <h2 className="font-display text-xl font-semibold">Your requests</h2>
        {requests.length === 0 ? (
          <div className="card mt-3 p-6 text-sm text-emerald-950/60">No service requests yet.</div>
        ) : (
          <div className="mt-3 space-y-3">
            {requests.map((r) => {
              const svc = SERVICES.find((s) => s.type === r.type);
              return (
                <div key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{svc?.icon || "•"}</span>
                    <div>
                      <p className="text-sm font-semibold">
                        {svc?.title || r.type}
                        {r.date ? ` · ${r.date}${r.time ? ` ${r.time}` : ""}` : ""}
                      </p>
                      <p className="text-xs text-emerald-950/60">
                        {[r.pickup, r.dropoff].filter(Boolean).join(" → ") || (r.details || "").slice(0, 80)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
