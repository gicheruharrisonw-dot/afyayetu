"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const TYPE_COLORS: Record<string, string> = {
  CONSULTATION: "bg-emerald-100 text-emerald-800",
  LAB: "bg-blue-100 text-blue-800",
  IMAGING: "bg-indigo-100 text-indigo-800",
  DISCHARGE: "bg-gray-200 text-gray-700",
  VACCINATION: "bg-amber-100 text-amber-800",
  REFERRAL: "bg-purple-100 text-purple-800",
};

const DOC_LABELS: Record<string, string> = {
  MEDICAL_IMAGE: "Medical image",
  REFERRAL: "Referral letter",
  LAB_REPORT: "Lab report",
  SCAN: "Scan / X-ray",
  INSURANCE_CARD: "Insurance card",
  SHA_CARD: "SHA card",
  OTHER: "Other",
};

export default function PatientRecordsPage() {
  const [tab, setTab] = useState<"records" | "prescriptions" | "documents">("records");
  const [records, setRecords] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // upload form state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadType, setUploadType] = useState("MEDICAL_IMAGE");
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function loadAll() {
    try {
      const [recRes, rxRes, docRes] = await Promise.all([
        fetch("/api/records"),
        fetch("/api/prescriptions"),
        fetch("/api/medical-docs"),
      ]);
      if (!recRes.ok) throw new Error("Could not load your records");
      if (!rxRes.ok) throw new Error("Could not load your prescriptions");
      if (!docRes.ok) throw new Error("Could not load your medical documents");
      setRecords((await recRes.json()).records || []);
      setPrescriptions((await rxRes.json()).prescriptions || []);
      setDocuments((await docRes.json()).documents || []);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!uploadTitle.trim()) {
      setUploadError("Give the document a title first (e.g. \"GP referral — Dr Kariuki\").");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "secure");
      const upRes = await fetch("/api/upload", { method: "POST", body: fd });
      const up = await upRes.json();
      if (!upRes.ok) throw new Error(up.error || "Upload failed");

      const saveRes = await fetch("/api/medical-docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: uploadTitle,
          type: uploadType,
          fileKey: up.key,
          fileName: up.fileName,
          mimeType: up.mime,
          notes: uploadNotes || null,
        }),
      });
      if (!saveRes.ok) {
        const err = await saveRes.json();
        throw new Error(err.error || "Could not save document");
      }
      setUploadTitle("");
      setUploadNotes("");
      setUploadType("MEDICAL_IMAGE");
      await loadAll();
    } catch (e: any) {
      setUploadError(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function deleteDoc(id: string) {
    if (!confirm("Remove this document? This can't be undone.")) return;
    await fetch("/api/medical-docs", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadAll();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Records &amp; prescriptions</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Only you and clinicians in your care can see this. Every access is logged.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["records", "Medical records"],
          ["prescriptions", "Prescriptions"],
          ["documents", `My documents${documents.length ? ` · ${documents.length}` : ""}`],
        ].map(([v, l]) => (
          <button
            key={v}
            onClick={() => setTab(v as any)}
            className={tab === v ? "btn-primary px-4 py-2 text-sm" : "btn-ghost px-4 py-2 text-sm"}
          >
            {l}
          </button>
        ))}
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>}
      {loading && <p className="text-sm text-emerald-950/60">Loading your health history…</p>}

      {!loading && !error && tab === "records" && (
        records.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No records yet</p>
            <p className="mt-1 text-sm text-emerald-950/60">Records added by your clinicians will appear here.</p>
          </div>
        ) : (
          <div className="relative space-y-4 border-l-2 border-emerald-900/10 pl-6">
            {records.map((r) => (
              <div key={r.id} className="relative">
                <span className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-white bg-[var(--pine)]" aria-hidden="true" />
                <div className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`badge ${TYPE_COLORS[r.type] || "bg-gray-100 text-gray-700"}`}>
                      {String(r.type || "").replaceAll("_", " ")}
                    </span>
                    <span className="text-xs text-emerald-950/50">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-semibold text-[var(--pine-deep)]">{r.title}</p>
                  <p className="text-xs text-emerald-950/50">By {r.author?.fullName}</p>
                  <p className="mt-2 whitespace-pre-line text-sm text-emerald-950/70">{r.notes}</p>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {!loading && !error && tab === "prescriptions" && (
        prescriptions.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No prescriptions yet</p>
            <p className="mt-1 text-sm text-emerald-950/60">Prescriptions issued after your visits will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">
                      {rx.diagnosis || "Prescription"}
                    </p>
                    <p className="text-xs text-emerald-950/50">
                      Prescribed by {rx.prescriber?.fullName} · {new Date(rx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={rx.status} />
                </div>
                <ul className="mt-3 divide-y divide-emerald-900/5">
                  {(rx.items || []).map((item: any, i: number) => (
                    <li key={i} className="py-3 text-sm">
                      <p className="font-semibold">{item.medication}</p>
                      <p className="text-emerald-950/60">
                        {item.dosage} · {item.frequency} · {item.durationDays} days
                      </p>
                      {item.instructions && <p className="text-xs text-emerald-950/50">{item.instructions}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )
      )}

      {!loading && !error && tab === "documents" && (
        <div className="space-y-6">
          <div className="card p-5">
            <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Upload a medical image or document</p>
            <p className="mt-1 text-sm text-emerald-950/60">
              Referrals, scan images, lab reports, insurance and SHA cards — up to 10 MB per file
              (JPG, PNG, WEBP, PDF). Files are shared automatically with the clinicians treating you
              (active bookings only); every view is recorded in the audit log.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="doc-title">Document title</label>
                <input id="doc-title" className="input" placeholder="e.g. GP referral — Dr Kariuki, 10 Jun 2026"
                  value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="doc-type">Type</label>
                <select id="doc-type" className="input" value={uploadType} onChange={(e) => setUploadType(e.target.value)}>
                  {Object.entries(DOC_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="label" htmlFor="doc-notes">Notes (optional)</label>
                <input id="doc-notes" className="input" placeholder="Anything the clinician should know at a glance"
                  value={uploadNotes} onChange={(e) => setUploadNotes(e.target.value)} />
              </div>
            </div>
            {uploadError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{uploadError}</p>}
            <label className={`mt-4 inline-flex cursor-pointer ${uploading ? "opacity-60" : ""}`}>
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden"
                onChange={handleFile} disabled={uploading} />
              <span className="btn-primary text-sm">{uploading ? "Uploading…" : "Choose file & upload"}</span>
            </label>
          </div>

          {documents.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No documents yet</p>
              <p className="mt-1 text-sm text-emerald-950/60">Anything you upload here appears alongside your file for your treating clinicians to see.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((d) => {
                const url = `/api/files/secure/${d.fileKey}`;
                const isImage = (d.mimeType || "").startsWith("image/");
                return (
                  <div key={d.id} className="card overflow-hidden">
                    {isImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={url} alt={d.title} className="h-40 w-full bg-emerald-950/5 object-cover" />
                    ) : (
                      <div className="flex h-40 w-full items-center justify-center bg-emerald-950/5">
                        <span className="badge bg-emerald-100 text-emerald-800">PDF</span>
                      </div>
                    )}
                    <div className="p-4">
                      <p className="font-semibold text-[var(--pine-deep)]">{d.title}</p>
                      <p className="mt-0.5 text-xs text-emerald-950/50">
                        {DOC_LABELS[d.type] || d.type} · Uploaded {new Date(d.createdAt).toLocaleDateString()}
                        {d.uploader?.role === "PRACTITIONER" && ` by ${d.uploader.fullName}`}
                      </p>
                      {d.notes && <p className="mt-2 text-xs text-emerald-950/70">{d.notes}</p>}
                      <div className="mt-3 flex gap-2 text-sm">
                        <a href={url} target="_blank" rel="noreferrer" className="btn-ghost !px-3 !py-1.5 text-xs">Open</a>
                        <button onClick={() => deleteDoc(d.id)} className="text-xs font-semibold text-red-700 hover:underline">Delete</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
