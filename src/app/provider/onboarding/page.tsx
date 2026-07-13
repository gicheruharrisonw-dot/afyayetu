"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const TYPE_LABELS: Record<string, { label: string; desc: string; needsExpiry: boolean }> = {
  KMPDC_LICENCE: { label: "KMPDC licence", desc: "Kenya Medical Practitioners & Dentists Council registration certificate.", needsExpiry: true },
  NCK_LICENCE: { label: "NCK licence", desc: "Nursing Council of Kenya registration certificate.", needsExpiry: true },
  COC_LICENCE: { label: "COC licence", desc: "Clinical Officers Council registration certificate.", needsExpiry: true },
  PPB_LICENCE: { label: "PPB licence", desc: "Pharmacy and Poisons Board registration certificate.", needsExpiry: true },
  KMLTTB_LICENCE: { label: "KMLTTB licence", desc: "Kenya Medical Laboratory Technicians and Technologists Board.", needsExpiry: true },
  KNDI_LICENCE: { label: "KNDI licence", desc: "Kenya Nutritionists and Dieticians Institute.", needsExpiry: true },
  ANNUAL_PRACTICE_CERT: { label: "Annual practice certificate", desc: "Current-year practising certificate from your regulator.", needsExpiry: true },
  QUALIFICATION_CERT: { label: "Qualification certificate", desc: "Your degree or diploma awarding you the professional qualification.", needsExpiry: false },
  PROFESSIONAL_INDEMNITY: { label: "Professional indemnity insurance", desc: "Certificate of currency from your insurer.", needsExpiry: true },
  GOOD_CONDUCT: { label: "Certificate of good conduct", desc: "Directorate of Criminal Investigations (DCI) clearance.", needsExpiry: true },
  KRA_PIN: { label: "KRA PIN certificate", desc: "For provider settlements and tax reporting.", needsExpiry: false },
  SHA_ACCREDITATION: { label: "SHA accreditation", desc: "Social Health Authority accreditation, where applicable.", needsExpiry: true },
  FACILITY_LICENCE: { label: "Facility licence (MOH)", desc: "Ministry of Health operating licence for your facility or service.", needsExpiry: true },
  BUSINESS_REGISTRATION: { label: "Business registration", desc: "Certificate of incorporation or business name registration.", needsExpiry: false },
  VEHICLE_INSPECTION: { label: "Vehicle inspection certificate", desc: "NTSA inspection for each ambulance / transport vehicle.", needsExpiry: true },
  NTSA_PSV_LICENCE: { label: "NTSA / PSV licence", desc: "Public service vehicle licensing for patient transport operations.", needsExpiry: true },
  CHILDCARE_LICENCE: { label: "Childcare centre licence", desc: "Registration with the Department of Children Services / county childcare regulations.", needsExpiry: true },
  AGED_CARE_LICENCE: { label: "Aged care facility licence", desc: "Ministry of Health / county licence for aged-care and nursing-home operation.", needsExpiry: true },
  PHARMACY_LICENCE: { label: "Pharmacy licence (PPB)", desc: "Pharmacy and Poisons Board premises licence for dispensing and delivery.", needsExpiry: true },
  LAB_LICENCE: { label: "Laboratory licence (KMLTTB)", desc: "Kenya Medical Laboratory Technicians and Technologists Board facility licence.", needsExpiry: true },
};

export default function OnboardingPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadingType, setUploadingType] = useState("");
  const [expiryDrafts, setExpiryDrafts] = useState<Record<string, string>>({});

  async function load() {
    try {
      const res = await fetch("/api/practitioner/compliance");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not load onboarding");
      setData(d);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function uploadDoc(type: string, file: File) {
    setUploadingType(type);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "secure");
      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const up = await upRes.json();
      if (!upRes.ok) throw new Error(up.error || "Upload failed");

      const saveRes = await fetch("/api/practitioner/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          fileKey: up.key,
          fileName: up.fileName,
          expiryDate: expiryDrafts[type] || null,
        }),
      });
      if (!saveRes.ok) {
        const err = await saveRes.json();
        throw new Error(err.error || "Could not save evidence");
      }
      setExpiryDrafts((prev) => ({ ...prev, [type]: "" }));
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploadingType("");
    }
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading your onboarding…</p>;
  if (!data) return null;

  const latestByType: Record<string, any> = {};
  for (const d of data.documents || []) if (!latestByType[d.type]) latestByType[d.type] = d;

  const requiredList = data.required as string[];
  const regulatorList = data.regulator as string[];
  const optionalList = data.optional as string[];
  const progressPct = data.progressPct as number;

  function DocCard({ type }: { type: string }) {
    const info = TYPE_LABELS[type];
    const latest = latestByType[type];
    return (
      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex-1">
            <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">{info.label}</p>
            <p className="text-sm text-emerald-950/60">{info.desc}</p>
            {latest && (
              <p className="mt-2 text-xs text-emerald-950/50">
                Uploaded {new Date(latest.createdAt).toLocaleDateString()}
                {latest.expiryDate ? ` · Expires ${new Date(latest.expiryDate).toLocaleDateString()}` : ""}
                {latest.note ? ` · Reviewer note: ${latest.note}` : ""}
              </p>
            )}
          </div>
          {latest ? <StatusBadge status={latest.status} /> : (
            <span className="badge bg-gray-100 text-gray-600">Not uploaded</span>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          {info.needsExpiry && (
            <div>
              <label className="label" htmlFor={`exp-${type}`}>Expiry date (if applicable)</label>
              <input id={`exp-${type}`} type="date" className="input"
                value={expiryDrafts[type] || ""}
                onChange={(e) => setExpiryDrafts((prev) => ({ ...prev, [type]: e.target.value }))} />
            </div>
          )}
          <label className={`inline-flex cursor-pointer ${uploadingType === type ? "opacity-60" : ""}`}>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) uploadDoc(type, f);
              }}
              disabled={uploadingType === type} />
            <span className="btn-primary text-sm">
              {uploadingType === type ? "Uploading…" : latest ? "Replace" : "Upload evidence"}
            </span>
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Onboarding &amp; compliance</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Upload the evidence AfyaYetu needs to verify your licence against KMPDC, NCK, COC, PPB,
          KMLTTB or KNDI. Your profile is hidden from patient search until your required documents
          are approved. We&apos;ll remind you before anything expires.
        </p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Progress</p>
          <p className="font-display text-2xl font-bold text-[var(--pine)]">{progressPct}%</p>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[var(--sage)]">
          <div className="h-full rounded-full bg-[var(--pine)] transition-all" style={{ width: `${progressPct}%` }} />
        </div>
        {progressPct === 100 && data.requiredMet ? (
          <p className="mt-3 text-sm font-semibold text-emerald-800">
            All required evidence uploaded — sit tight while AfyaYetu reviews. You&apos;ll get a notification once verified.
          </p>
        ) : (
          <p className="mt-3 text-sm text-emerald-950/60">
            Missing: {data.missing.length
              ? data.missing.map((t: string) => t === "REGULATOR_LICENCE" ? "A regulator licence (KMPDC / NCK / COC / PPB / KMLTTB / KNDI)" : TYPE_LABELS[t]?.label || t).join(", ")
              : "Nothing — awaiting review."}
          </p>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Required</h2>
        <p className="text-sm text-emerald-950/60">Upload one regulator licence plus your annual practising and qualification certificates.</p>
        <div className="mt-4 space-y-4">
          {regulatorList.length > 0 && (<div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Regulator licence — upload the one for your profession</p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {regulatorList.map((t) => <DocCard key={t} type={t} />)}
            </div>
          </div>)}
          <div className="grid gap-4 md:grid-cols-2">
            {requiredList.map((t) => <DocCard key={t} type={t} />)}
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Optional — but strengthens trust</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {optionalList.map((t) => <DocCard key={t} type={t} />)}
        </div>
      </div>
    </div>
  );
}
