"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

type Cat = { key: string; title: string; icon: string; blurb: string; items: string[] };

const CATEGORIES: Cat[] = [
  { key: "HOME_CARE", title: "Home Care", icon: "🏠", blurb: "Skilled clinical care delivered at home.",
    items: ["Home Nursing", "Doctor Home Visit", "Clinical Officer Home Visit", "Physiotherapy", "Occupational Therapy",
      "Speech Therapy", "Palliative Care", "Elderly Care", "Disability Support", "Wound Care", "Post-Surgery Care",
      "Maternal & Newborn Home Care", "Child Health Home Visit", "Home Vaccination", "Home IV Therapy",
      "Home Dialysis Support", "Medication Administration", "Nutrition & Dietitian Visit", "Mental Health Counselling",
      "Medical Equipment Setup", "Home Blood Sample Collection"] },
  { key: "PERSONAL_CARE", title: "Personal Care", icon: "🤝", blurb: "Daily-living and caregiver support.",
    items: ["Personal Hygiene Assistance", "Bathing & Grooming", "Mobility Assistance", "Meal Preparation",
      "Medication Reminders", "Companionship", "Overnight Care", "Respite Care", "Live-in Caregiver"] },
  { key: "COMMUNITY_CARE", title: "Community Care", icon: "🌍", blurb: "Community health outreach and follow-up.",
    items: ["Community Health Volunteer (CHV) Visit", "Health Education", "Chronic Disease Follow-up",
      "Family Planning Services", "Immunization Outreach", "Nutrition Support"] },
  { key: "EMERGENCY_CARE", title: "Emergency Care", icon: "🚑", blurb: "Urgent response. For life-threatening cases call 999/112.",
    items: ["Request Ambulance", "Emergency Doctor", "Emergency Nurse", "Emergency Medical Transport", "Air Ambulance (where available)"] },
  { key: "REHAB_CARE", title: "Rehabilitation", icon: "♿", blurb: "Recovery and rehabilitation programmes.",
    items: ["Physical Rehabilitation", "Cardiac Rehabilitation", "Stroke Rehabilitation", "Orthopaedic Rehabilitation",
      "Neurological Rehabilitation", "Prosthetics & Orthotics Support"] },
  { key: "SPECIALIST_CARE", title: "Specialist Care", icon: "🩺", blurb: "Consult a specialist or get a second opinion.",
    items: ["Specialist Consultation", "Second Opinion", "Oncology Care", "Renal Care", "Cardiology", "Neurology", "Mental Health Services"] },
  { key: "DIAGNOSTIC_CARE", title: "Diagnostics", icon: "🧪", blurb: "Tests and screening at home or in-centre.",
    items: ["Home Laboratory Collection", "ECG at Home", "Ultrasound Booking", "Radiology Appointment", "Health Screening Packages"] },
  { key: "CARE_PACKAGE", title: "Care Packages", icon: "📦", blurb: "Bundled programmes for ongoing needs.",
    items: ["Elderly Care Package", "Post-Hospital Recovery Package", "Maternity Care Package", "Child Wellness Package",
      "Chronic Disease Management Package", "Palliative Care Package"] },
];

const catByKey = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

export default function RequestCarePage() {
  const [activeCat, setActiveCat] = useState("HOME_CARE");
  const [sel, setSel] = useState<{ cat: Cat; item: string } | null>(null);
  const [providers, setProviders] = useState<any[]>([]);
  const [chosen, setChosen] = useState("");
  const [family, setFamily] = useState<string[]>([]);
  const [form, setForm] = useState<any>({});
  const [forMember, setForMember] = useState("");
  const [requests, setRequests] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadRequests() {
    const d = await (await fetch("/api/service-requests")).json();
    setRequests((d.requests || []).filter((r: any) => catByKey[r.type]));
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
    loadRequests();
  }, []);

  async function openItem(cat: Cat, item: string) {
    setSel({ cat, item }); setChosen(""); setForm({}); setForMember(""); setMsg(""); setProviders([]);
    const d = await (await fetch(`/api/service-providers?type=${cat.key}&sort=rating`)).json();
    setProviders(d.providers || []);
    setTimeout(() => document.getElementById("care-form")?.scrollIntoView({ behavior: "smooth" }), 60);
  }

  async function submit() {
    if (!sel) return;
    if (!form.phone) return setError("A phone number is required so a coordinator can call you.");
    setBusy(true); setError(""); setMsg("");
    const res = await fetch("/api/service-requests", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: sel.cat.key, careType: sel.item, facilityId: chosen || null, forMember: forMember || null,
        details: form.details || sel.item, phone: form.phone, date: form.date || null, time: form.time || null,
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not send request");
    setMsg(`“${sel.item}” requested — an AfyaYetu care coordinator will call you to confirm details and pricing.`);
    setSel(null); loadRequests();
  }

  const cat = CATEGORIES.find((c) => c.key === activeCat)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Request care</h1>
        <p className="mt-1 max-w-2xl text-sm text-emerald-950/60">
          One place to request care — at home, in the community, in an emergency, rehabilitation, specialist,
          diagnostics or a bundled package. Verified providers only; a coordinator confirms every request.
        </p>
      </div>

      {msg && <div className="card border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{msg}</div>}
      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button key={c.key} onClick={() => setActiveCat(c.key)}
            className={`badge border transition ${activeCat === c.key
              ? "border-[var(--pine)] bg-[var(--pine)] text-white"
              : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"}`}>
            {c.icon} {c.title}
          </button>
        ))}
      </div>

      {/* Items in the active category */}
      <div className="card p-6">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">{cat.icon} {cat.title}</p>
        <p className="mt-1 text-sm text-emerald-950/60">{cat.blurb}</p>
        {cat.key === "EMERGENCY_CARE" && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
            Life-threatening emergency? Call 999 or 112 now, or use the SOS button.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {cat.items.map((item) => (
            <button key={item} onClick={() => openItem(cat, item)}
              className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                sel?.item === item ? "border-[var(--pine)] bg-[var(--sage)]/50 text-[var(--pine-deep)]"
                : "border-emerald-900/10 bg-white text-emerald-950/70 hover:border-[var(--pine)]/40 hover:bg-[var(--sage)]/30"}`}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Request form */}
      {sel && (
        <div id="care-form" className="card scroll-mt-24 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--sage)]/40 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">{sel.cat.title}</p>
              <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">{sel.item}</p>
            </div>
            <button onClick={() => setSel(null)} className="btn-ghost !px-4 !py-2 text-sm">Close</button>
          </div>

          <div className="grid gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
            {/* provider pick */}
            <div>
              <p className="mb-2 text-sm font-semibold text-[var(--pine-deep)]">Choose a verified provider (optional)</p>
              {providers.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No verified provider listed for this yet — send the request and a coordinator will assign the best match.
                </div>
              ) : (
                <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {providers.map((pv) => (
                    <button key={pv.userId} onClick={() => setChosen(chosen === pv.userId ? "" : pv.userId)}
                      className={`rounded-xl border p-3 text-left text-sm transition ${chosen === pv.userId
                        ? "border-[var(--pine)] bg-[var(--sage)]/40 ring-1 ring-[var(--pine)]"
                        : "border-emerald-900/10 bg-white hover:bg-[var(--sage)]/20"}`}>
                      <p className="font-semibold">{pv.name} <span className="text-[var(--pine)]">✓</span></p>
                      <p className="text-xs text-emerald-950/55">{pv.county}{pv.subCounty ? `, ${pv.subCounty}` : ""}</p>
                      <p className="mt-1 text-xs"><span className="font-bold text-[var(--gold)]">★ {pv.ratingAvg.toFixed(1)}</span>
                        <span className="text-emerald-950/55"> · {pv.acceptanceRate}% accept</span>
                        {pv.is24Hour && <span className="ml-1 badge bg-emerald-100 text-emerald-800">24/7</span>}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* details */}
            <div className="rounded-2xl bg-[var(--msafi)] p-5">
              <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Request details</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><label className="label">Preferred date</label><input type="date" className="input" onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                <div><label className="label">Time</label><input type="time" className="input" onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
              </div>
              <div className="mt-3"><label className="label">Who is this care for?</label>
                <select className="input" value={forMember} onChange={(e) => setForMember(e.target.value)}>
                  <option value="">Myself</option>
                  {family.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="mt-3"><label className="label">Details</label>
                <textarea className="input min-h-[80px]" placeholder="Condition, address, how often, anything the caregiver should know…"
                  onChange={(e) => setForm({ ...form, details: e.target.value })} /></div>
              <div className="mt-3"><label className="label">Phone (for the coordinator to call)</label>
                <input className="input" placeholder="07XX XXX XXX" onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <button onClick={submit} disabled={busy} className="btn-primary mt-4 w-full">
                {busy ? "Sending…" : "Send care request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Your care requests */}
      <div>
        <h2 className="font-display text-xl font-semibold">Your care requests</h2>
        {requests.length === 0 ? (
          <div className="card mt-3 p-6 text-sm text-emerald-950/60">No care requests yet.</div>
        ) : (
          <div className="mt-3 space-y-3">
            {requests.map((r) => (
              <div key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{catByKey[r.type]?.icon || "•"}</span>
                  <div>
                    <p className="text-sm font-semibold">
                      {r.careType || catByKey[r.type]?.title || r.type}
                      {r.date ? ` · ${r.date}${r.time ? ` ${r.time}` : ""}` : ""}
                    </p>
                    <p className="text-xs text-emerald-950/60">{(r.details || "").slice(0, 90)}</p>
                  </div>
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
