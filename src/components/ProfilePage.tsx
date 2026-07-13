"use client";
import { useEffect, useState } from "react";

/**
 * Self-service profile page, shared across all roles.
 * Layout mirrors the sectioned "Profile Details" pattern: avatar with photo
 * upload, then per-section Edit toggles. Patients get About me, Address,
 * Care recipient and Health & insurance sections on top of the basics.
 */

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

function Section({ title, editing, onToggle, children, view }: {
  title: string; editing: boolean; onToggle: () => void;
  children: React.ReactNode; view: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">{title}</h2>
        <button onClick={onToggle} className="btn-ghost !px-4 !py-1.5 text-sm">
          {editing ? "Close" : "Edit"}
        </button>
      </div>
      <div className="mt-4">{editing ? children : view}</div>
    </div>
  );
}

function Field({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">{label}</dt>
      <dd className="text-sm">{value !== null && value !== undefined && value !== "" ? value : "—"}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const [me, setMe] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [editing, setEditing] = useState<string>("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load() {
    const data = await (await fetch("/api/me")).json();
    setMe(data.user);
    const p = data.user?.patientProfile || {};
    setForm({
      fullName: data.user?.fullName || "", phone: data.user?.phone || "",
      dateOfBirth: p.dateOfBirth || "", gender: p.gender || "", bloodGroup: p.bloodGroup || "",
      county: p.county || "", subCounty: p.subCounty || "", street: p.street || "",
      aboutMe: p.aboutMe || "", allergies: p.allergies || "", chronicIllness: p.chronicIllness || "",
      shaNumber: p.shaNumber || "", insurer: p.insurer || "",
      careRelationship: p.careRelationship || "", careRecipientAge: p.careRecipientAge || "",
      careDiagnosis: p.careDiagnosis || "",
    });
  }
  useEffect(() => { load(); }, []);

  const set = (k: string) => (e: React.ChangeEvent<any>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  async function save(fields: string[]) {
    setError("");
    const payload: any = {};
    for (const f of fields) payload[f] = form[f];
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not save");
    setEditing("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    load();
  }

  async function uploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "public");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      const save = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: data.url }),
      });
      if (!save.ok) throw new Error("Could not save photo");
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (!me) return <p className="text-sm text-emerald-950/60">Loading your profile…</p>;

  const isPatient = me.role === "PATIENT";
  const p = me.patientProfile || {};
  const inputCls = "input";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Profile details</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          {isPatient
            ? "Your personal information — shared with practitioners when you make a booking."
            : "Your account information across AfyaYetu."}
        </p>
      </div>

      {saved && <div className="card border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Saved.</div>}
      {error && <div className="card border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {/* Avatar + identity strip */}
      <div className="card flex flex-wrap items-center gap-5 p-6">
        {me.photoUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={me.photoUrl} alt={me.fullName} className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--pine)]/30" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--pine)] font-display text-2xl font-bold text-white">
            {initials(me.fullName)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">{me.fullName}</p>
          <p className="text-sm text-emerald-950/60">
            {isPatient
              ? `Patient${p.county ? ` · ${p.county}${p.subCounty ? `, ${p.subCounty}` : ""}` : ""}`
              : me.role.replaceAll("_", " ").toLowerCase()}
          </p>
          {isPatient && p.shaNumber && (
            <span className="badge mt-1 bg-emerald-100 text-emerald-800">SHA · {p.shaNumber}</span>
          )}
        </div>
        <div className="flex flex-col items-start gap-1">
          <label className={`inline-flex cursor-pointer ${uploading ? "opacity-60" : ""}`}>
            <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={uploadPhoto} disabled={uploading} />
            <span className="btn-primary !px-4 !py-2 text-sm">{uploading ? "Uploading…" : me.photoUrl ? "Change photo" : "Upload photo"}</span>
          </label>
          {me.photoUrl && (
            <button onClick={async () => { await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ photoUrl: "" }) }); load(); }}
              className="text-xs font-semibold text-red-700 hover:underline">
              Remove photo
            </button>
          )}
        </div>
      </div>

      <Section title="Personal details" editing={editing === "personal"}
        onToggle={() => setEditing(editing === "personal" ? "" : "personal")}
        view={
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
            <Field label="Full name" value={me.fullName} />
            <Field label="Email" value={me.email} />
            <Field label="Phone" value={me.phone} />
            {isPatient && <Field label="Date of birth" value={p.dateOfBirth} />}
            {isPatient && <Field label="Gender" value={p.gender} />}
            {isPatient && <Field label="Blood group" value={p.bloodGroup} />}
          </dl>
        }>
        <div className="grid gap-3 md:grid-cols-3">
          <div><label className="label">Full name</label><input className={inputCls} value={form.fullName} onChange={set("fullName")} /></div>
          <div><label className="label">Phone</label><input className={inputCls} value={form.phone} onChange={set("phone")} /></div>
          {isPatient && <div><label className="label">Date of birth</label><input type="date" className={inputCls} value={form.dateOfBirth} onChange={set("dateOfBirth")} /></div>}
          {isPatient && (
            <div><label className="label">Gender</label>
              <select className={inputCls} value={form.gender} onChange={set("gender")}>
                <option value="">—</option><option>Female</option><option>Male</option><option>Other</option>
              </select>
            </div>
          )}
          {isPatient && (
            <div><label className="label">Blood group</label>
              <select className={inputCls} value={form.bloodGroup} onChange={set("bloodGroup")}>
                <option value="">—</option>
                {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
          )}
          <div className="flex items-end md:col-span-3">
            <button onClick={() => save(["fullName", "phone", ...(isPatient ? ["dateOfBirth", "gender", "bloodGroup"] : [])])} className="btn-primary !px-5 !py-2 text-sm">Save</button>
          </div>
        </div>
      </Section>

      {isPatient && (
        <>
          <Section title="About me" editing={editing === "about"}
            onToggle={() => setEditing(editing === "about" ? "" : "about")}
            view={<p className="whitespace-pre-line text-sm text-emerald-950/70">{p.aboutMe || "Tell practitioners a little about you and what you're looking for — it helps them prepare for your visit."}</p>}>
            <div className="space-y-3">
              <textarea className="input min-h-[110px]" placeholder="e.g. I'm a parent of a child with asthma looking for a paediatrician who does home visits around Westlands. Saturday mornings work best."
                value={form.aboutMe} onChange={set("aboutMe")} />
              <button onClick={() => save(["aboutMe"])} className="btn-primary !px-5 !py-2 text-sm">Save</button>
            </div>
          </Section>

          <Section title="Address details" editing={editing === "address"}
            onToggle={() => setEditing(editing === "address" ? "" : "address")}
            view={
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
                <Field label="Street / estate" value={p.street} />
                <Field label="County" value={p.county} />
                <Field label="Sub-county" value={p.subCounty} />
              </dl>
            }>
            <div className="grid gap-3 md:grid-cols-3">
              <div><label className="label">Street / estate</label><input className={inputCls} value={form.street} onChange={set("street")} /></div>
              <div><label className="label">County</label><input className={inputCls} value={form.county} onChange={set("county")} /></div>
              <div><label className="label">Sub-county</label><input className={inputCls} value={form.subCounty} onChange={set("subCounty")} /></div>
              <div className="md:col-span-3"><button onClick={() => save(["street", "county", "subCounty"])} className="btn-primary !px-5 !py-2 text-sm">Save</button></div>
            </div>
          </Section>

          <Section title="Care recipient details" editing={editing === "care"}
            onToggle={() => setEditing(editing === "care" ? "" : "care")}
            view={
              p.careRelationship ? (
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
                  <Field label="Relationship" value={p.careRelationship} />
                  <Field label="Recipient age" value={p.careRecipientAge ? `${p.careRecipientAge} years` : null} />
                  <Field label="Diagnosis / condition" value={p.careDiagnosis} />
                </dl>
              ) : (
                <p className="text-sm text-emerald-950/60">Booking for a child, parent or someone you care for? Add their details so practitioners can prepare.</p>
              )
            }>
            <div className="grid gap-3 md:grid-cols-3">
              <div><label className="label">Relationship</label>
                <select className={inputCls} value={form.careRelationship} onChange={set("careRelationship")}>
                  <option value="">Not applicable — booking for myself</option>
                  <option>Parent / carer</option><option>Child of recipient</option>
                  <option>Spouse</option><option>Guardian</option><option>Other</option>
                </select>
              </div>
              <div><label className="label">Recipient age</label><input type="number" min={0} className={inputCls} value={form.careRecipientAge} onChange={set("careRecipientAge")} /></div>
              <div><label className="label">Diagnosis / condition</label><input className={inputCls} value={form.careDiagnosis} onChange={set("careDiagnosis")} /></div>
              <div className="md:col-span-3"><button onClick={() => save(["careRelationship", "careRecipientAge", "careDiagnosis"])} className="btn-primary !px-5 !py-2 text-sm">Save</button></div>
            </div>
          </Section>

          <Section title="Health & insurance" editing={editing === "health"}
            onToggle={() => setEditing(editing === "health" ? "" : "health")}
            view={
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-2">
                <Field label="Allergies" value={p.allergies} />
                <Field label="Chronic conditions" value={p.chronicIllness} />
                <Field label="SHA number" value={p.shaNumber} />
                <Field label="Private insurer" value={p.insurer} />
              </dl>
            }>
            <div className="grid gap-3 md:grid-cols-2">
              <div><label className="label">Allergies</label><input className={inputCls} value={form.allergies} onChange={set("allergies")} /></div>
              <div><label className="label">Chronic conditions</label><input className={inputCls} value={form.chronicIllness} onChange={set("chronicIllness")} /></div>
              <div><label className="label">SHA number</label><input className={inputCls} value={form.shaNumber} onChange={set("shaNumber")} /></div>
              <div><label className="label">Private insurer</label><input className={inputCls} value={form.insurer} onChange={set("insurer")} /></div>
              <div className="md:col-span-2"><button onClick={() => save(["allergies", "chronicIllness", "shaNumber", "insurer"])} className="btn-primary !px-5 !py-2 text-sm">Save</button></div>
            </div>
          </Section>
        </>
      )}

      {me.role === "PRACTITIONER" && (
        <div className="card p-5 text-sm text-emerald-950/70">
          Fees, availability, biography and services are managed under{" "}
          <a href="/provider/profile" className="font-semibold text-[var(--pine)] hover:underline">Profile &amp; availability</a>;
          licence evidence under <a href="/provider/onboarding" className="font-semibold text-[var(--pine)] hover:underline">Onboarding &amp; compliance</a>.
        </div>
      )}
    </div>
  );
}
