"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const SERVICES = [
  {
    type: "AMBULANCE", icon: "🚑", title: "Ambulance hire",
    desc: "Emergency and scheduled ambulance transfers — basic and advanced life support vehicles with trained crews.",
    note: "Life-threatening emergency? Call 999/112 first — this form is for scheduled or non-critical transfers.",
    fields: ["pickup", "dropoff", "date", "time"],
  },
  {
    type: "PATIENT_TRANSPORT", icon: "🚐", title: "Patient transport hire",
    desc: "Non-emergency medical shuttles — wheelchair-accessible vans, oxygen-equipped vehicles, hospital transfer runs.",
    note: "Ideal for dialysis runs, clinic visits, discharge pick-ups and cross-county transfers.",
    fields: ["pickup", "dropoff", "date", "time"],
  },
  {
    type: "CHILDCARE", icon: "🧒", title: "Childcare support",
    desc: "Child health services at home or in centres — newborn care, growth monitoring, vaccination visits, developmental support for ages 0–18.",
    note: "Include your child's age and needs; only verified childcare and home-care providers are shown.",
    fields: ["date"],
  },
  {
    type: "AGED_CARE", icon: "🧓", title: "Aged care support",
    desc: "Elderly care at home or in nursing homes — daily living assistance, dementia support, chronic disease care, live-in caregivers, palliative care.",
    note: "Describe the level of care (hourly, daily, live-in) and any conditions like dementia or limited mobility.",
    fields: ["date"],
  },
  {
    type: "HOME_NURSING", icon: "🏠", title: "Home care nursing",
    desc: "Skilled nurses and caregivers at home — wound care, IV therapy, elderly care, post-surgical support, palliative care.",
    note: "Describe the care needed and preferred schedule; a coordinator matches you with a verified nurse.",
    fields: ["date"],
  },
  {
    type: "PHARMACY_DELIVERY", icon: "💊", title: "Pharmacy delivery",
    desc: "Upload your prescription and get medicines delivered to your door from a verified PPB-licensed pharmacy.",
    note: "Attach a clear photo or PDF of your prescription. The pharmacy confirms stock and price before dispatch.",
    fields: ["prescription", "dropoff"],
  },
  {
    type: "LAB_TEST", icon: "🧪", title: "Blood test / lab referral",
    desc: "Order laboratory investigations from a verified lab — many offer home sample collection.",
    note: "List the tests requested (or attach a lab request form under details).",
    fields: ["date"],
  },
  {
    type: "RADIOLOGY", icon: "🩻", title: "Radiology / imaging",
    desc: "X-ray, ultrasound, CT and MRI at accredited imaging centres near you.",
    note: "Describe the scan requested and the referring doctor, if any.",
    fields: ["date"],
  },
  {
    type: "DNA_TEST", icon: "🧬", title: "DNA test",
    desc: "Paternity, maternity, sibling and ancestry DNA testing at accredited laboratories — with home sample collection where offered.",
    note: "For legal/court DNA cases, mention it in details so the lab follows chain-of-custody. Results are confidential.",
    fields: ["date"],
  },
];

export default function OtherServicesPage() {
  const [open, setOpen] = useState("");
  const [form, setForm] = useState<any>({});
  const [providers, setProviders] = useState<any[]>([]);
  const [provSort, setProvSort] = useState("rating");
  const [chosen, setChosen] = useState("");
  const [geo, setGeo] = useState<{lat:number;lng:number}|null>(null);
  const [family, setFamily] = useState<string[]>([]);
  const [forMember, setForMember] = useState("");
  const [rxUploading, setRxUploading] = useState(false);
  const [rxName, setRxName] = useState("");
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
  }, []);

  async function loadProviders(type: string, sort = provSort, g = geo) {
    const qs = new URLSearchParams({ type, sort });
    if (g) { qs.set("lat", String(g.lat)); qs.set("lng", String(g.lng)); }
    const d = await (await fetch("/api/service-providers?" + qs)).json();
    setProviders(d.providers || []);
  }

  function nearMe(type: string) {
    navigator.geolocation?.getCurrentPosition((pos) => {
      const g = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setGeo(g); setProvSort("distance"); loadProviders(type, "distance", g);
    });
  }
  const [requests, setRequests] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const d = await (await fetch("/api/service-requests")).json();
    setRequests(d.requests || []);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const h = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
    if (h) { setOpen(h); loadProviders(h); setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: "smooth" }), 300); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<any>) => setForm((f: any) => ({ ...f, [k]: e.target.value }));

  async function submit(type: string) {
    setError(""); setMsg("");
    const res = await fetch("/api/service-requests", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, type, facilityId: chosen || null, forMember: forMember || null }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not send request");
    setMsg("Request sent — an AfyaYetu coordinator will call you shortly to confirm details and pricing.");
    setOpen(""); setForm({});
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Other services</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Beyond clinic visits — ambulance, transport, home nursing, childcare, aged care, pharmacy delivery, lab and radiology across Kenya.
        </p>
        <p className="mt-2 rounded-lg bg-[var(--sage)]/60 px-3 py-2 text-xs font-medium text-emerald-950/80">
          ✓ Every provider below is registered on AfyaYetu and verified by our admin team — business
          registration, facility licence and service-specific credentials checked — before they can
          accept requests.
        </p>
      </div>

      {msg && <div className="card border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{msg}</div>}
      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 md:grid-cols-3">
        {SERVICES.map((s) => (
          <div key={s.type} id={s.type} className="card flex flex-col scroll-mt-24 p-6">
            <p className="text-3xl">{s.icon}</p>
            <h2 className="mt-2 font-display text-xl font-semibold text-[var(--pine-deep)]">{s.title}</h2>
            <p className="mt-1 flex-1 text-sm text-emerald-950/70">{s.desc}</p>
            <p className="mt-2 rounded-lg bg-[var(--sage)]/60 px-3 py-2 text-xs text-emerald-950/70">{s.note}</p>
            <button onClick={() => { const next = open === s.type ? "" : s.type; setOpen(next); setForm({}); setChosen(""); if (next) loadProviders(s.type); }}
              className="btn-primary mt-4 text-sm">
              {open === s.type ? "Close" : "Request this service"}
            </button>

            {open === s.type && (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="label !mb-0">Choose a verified provider</label>
                  <div className="flex gap-1">
                    <select className="input !w-auto !px-2 !py-1 text-xs" value={provSort}
                      onChange={(e) => { setProvSort(e.target.value); loadProviders(s.type, e.target.value); }}>
                      <option value="rating">Top rated</option>
                      <option value="acceptance">Acceptance rate</option>
                      <option value="availability">24/7 first</option>
                      <option value="distance">Nearest</option>
                    </select>
                    <button type="button" onClick={() => nearMe(s.type)} className="btn-ghost !px-2 !py-1 text-xs">📍 Near me</button>
                  </div>
                </div>
                {providers.length === 0 ? (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    No verified providers for this service yet — send the request and an AfyaYetu coordinator will assign one.
                  </p>
                ) : (
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {providers.map((pv) => (
                      <label key={pv.userId} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${chosen === pv.userId ? "border-[var(--pine)] bg-[var(--sage)]/50" : "border-emerald-900/10 bg-white hover:bg-[var(--sage)]/30"}`}>
                        <input type="radio" name={`prov-${s.type}`} checked={chosen === pv.userId} onChange={() => setChosen(pv.userId)} />
                        <span className="flex-1">
                          <span className="font-semibold">{pv.name}</span>{" "}
                          <span className="badge bg-emerald-100 text-emerald-800 !text-[10px]">✓ Verified</span>
                          <span className="block text-xs text-emerald-950/60">
                            {pv.county}{pv.subCounty ? `, ${pv.subCounty}` : ""}
                            {pv.distanceKm != null ? ` · ~${pv.distanceKm} km away` : ""}
                          </span>
                          <span className="mt-0.5 flex flex-wrap gap-2 text-xs">
                            {pv.is24Hour && <span className="badge bg-emerald-100 text-emerald-800">24/7</span>}
                            <span className="font-semibold text-[var(--gold)]">★ {pv.ratingAvg.toFixed(1)}</span>
                            <span className="text-emerald-950/60">{pv.acceptanceRate}% acceptance</span>
                            {pv.completedJobs > 0 && <span className="text-emerald-950/60">{pv.completedJobs} jobs done</span>}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                {s.fields.includes("prescription") && (
                  <div>
                    <label className="label">Prescription (photo or PDF)</label>
                    <label className={`inline-flex cursor-pointer ${rxUploading ? "opacity-60" : ""}`}>
                      <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden" onChange={uploadPrescription} disabled={rxUploading} />
                      <span className="btn-ghost !px-4 !py-2 text-sm">{rxUploading ? "Uploading…" : rxName ? "Replace prescription" : "Upload prescription"}</span>
                    </label>
                    {rxName && <span className="ml-2 text-xs text-emerald-800">✓ {rxName}</span>}
                  </div>
                )}
                {s.fields.includes("pickup") && (
                  <div><label className="label">Pick-up location</label><input className="input" onChange={set("pickup")} placeholder="e.g. Utawala, Nairobi" /></div>
                )}
                {s.fields.includes("dropoff") && (
                  <div><label className="label">Destination</label><input className="input" onChange={set("dropoff")} placeholder="e.g. Kenyatta National Hospital" /></div>
                )}
                {s.fields.includes("date") && (
                  <div><label className="label">Date needed</label><input type="date" className="input" onChange={set("date")} /></div>
                )}
                {s.fields.includes("time") && (
                  <div><label className="label">Time</label><input type="time" className="input" onChange={set("time")} /></div>
                )}
                <div><label className="label">Who is this service for?</label>
                  <select className="input" value={forMember} onChange={(e) => setForMember(e.target.value)}>
                    <option value="">Myself</option>
                    {family.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div><label className="label">Details</label>
                  <textarea className="input min-h-[70px]" onChange={set("details")}
                    placeholder={s.type === "HOME_NURSING" ? "Care needed, patient condition, how often…" : "Patient condition, special equipment needed…"} />
                </div>
                <div><label className="label">Phone (for the coordinator to call)</label><input className="input" onChange={set("phone")} placeholder="07XX XXX XXX" /></div>
                <button onClick={() => submit(s.type)} className="btn-primary w-full text-sm">Send request</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Your requests</h2>
        {requests.length === 0 ? (
          <div className="card mt-3 p-6 text-sm text-emerald-950/60">No service requests yet.</div>
        ) : (
          <div className="mt-3 space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold">
                    {SERVICES.find((s) => s.type === r.type)?.title || r.type}
                    {r.date ? ` · ${r.date}${r.time ? ` ${r.time}` : ""}` : ""}
                  </p>
                  <p className="text-xs text-emerald-950/60">
                    {[r.pickup, r.dropoff].filter(Boolean).join(" → ") || r.details.slice(0, 80)}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
