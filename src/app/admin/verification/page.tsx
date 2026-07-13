"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const STATUSES = ["All", "PENDING", "UNDER_REVIEW", "VERIFIED", "REJECTED", "SUSPENDED"];

export default function VerificationPage() {
  const [practitioners, setPractitioners] = useState<any[]>([]);
  const [facilities, setFacilities] = useState<any[]>([]);
  const [tab, setTab] = useState<"PRACTITIONER" | "FACILITY">("PRACTITIONER");
  const [filter, setFilter] = useState("All");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  // Compliance-evidence drawer (per practitioner)
  const [evidenceFor, setEvidenceFor] = useState("");
  const [evidence, setEvidence] = useState<any[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);

  async function toggleEvidence(userId: string) {
    if (evidenceFor === userId) {
      setEvidenceFor("");
      setEvidence([]);
      return;
    }
    setEvidenceFor(userId);
    setEvidenceLoading(true);
    try {
      const res = await fetch(`/api/admin/compliance?practitionerId=${userId}`);
      const data = await res.json();
      if (res.ok) setEvidence(data.documents || []);
    } finally {
      setEvidenceLoading(false);
    }
  }

  async function decideDoc(documentId: string, decision: string) {
    await fetch("/api/admin/compliance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId, decision }),
    });
    if (evidenceFor) {
      const res = await fetch(`/api/admin/compliance?practitionerId=${evidenceFor}`);
      const data = await res.json();
      if (res.ok) setEvidence(data.documents || []);
    }
  }

  async function load() {
    try {
      const res = await fetch("/api/admin/verification");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load applicants");
      setPractitioners(data.practitioners || []);
      setFacilities(data.facilities || []);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed to load applicants");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(kind: "PRACTITIONER" | "FACILITY", userId: string, decision: string) {
    setBusyId(userId);
    setError("");
    try {
      const res = await fetch("/api/admin/verification", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, userId, decision, note: notes[userId] || "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update verification");
      await load();
    } catch (e: any) {
      setError(e.message || "Could not update verification");
    } finally {
      setBusyId("");
    }
  }

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading verification queue…</p>;
  }

  const list = tab === "PRACTITIONER" ? practitioners : facilities;
  const filtered = filter === "All" ? list : list.filter((p: any) => p.verification === filter);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Verification centre</h1>
      <p className="mt-2 rounded-xl bg-[var(--sage)] px-4 py-3 text-sm font-medium text-emerald-950/80">
        Check the licence against the KMPDC / NCK / COC / PPB / KMLTTB register before approving.
      </p>

      {error && (
        <div className="card mt-4 border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">{error}</p>
        </div>
      )}

      <div className="mt-5 flex gap-2">
        <button
          onClick={() => setTab("PRACTITIONER")}
          className={tab === "PRACTITIONER" ? "btn-primary" : "btn-ghost"}
        >
          Practitioners ({practitioners.length})
        </button>
        <button
          onClick={() => setTab("FACILITY")}
          className={tab === "FACILITY" ? "btn-primary" : "btn-ghost"}
        >
          Facilities ({facilities.length})
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`badge border transition ${
              filter === s
                ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"
            }`}
          >
            {s.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {filtered.length === 0 && (
          <div className="card p-6 text-sm text-emerald-950/60">Nothing in this queue right now.</div>
        )}
        {filtered.map((p: any) => (
          <div key={p.user.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold">{p.user.fullName}</p>
                <p className="text-sm text-emerald-950/60">
                  {p.user.email} · {p.user.phone}
                </p>
                <p className="mt-1 text-sm text-emerald-950/70">
                  {tab === "PRACTITIONER" ? `${p.category} — ${p.specialty}` : p.facilityType} · {p.county}
                </p>
              </div>
              <StatusBadge status={p.verification} />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Registration no.</dt>
                <dd>{p.registrationNumber || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Licence no.</dt>
                <dd>{tab === "PRACTITIONER" ? p.licenceNumber || "—" : p.facilityLicence || "—"}</dd>
              </div>
              {tab === "PRACTITIONER" ? (
                <>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Regulatory body</dt>
                    <dd>{p.regulatoryBody || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Licence expiry</dt>
                    <dd>{p.licenceExpiry || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Experience</dt>
                    <dd>{p.yearsExperience} year(s)</dd>
                  </div>
                </>
              ) : (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">KRA PIN</dt>
                  <dd>{p.kraPin || "—"}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Applied</dt>
                <dd>{p.user.createdAt ? String(p.user.createdAt).slice(0, 10) : "—"}</dd>
              </div>
            </dl>

            {p.verificationNote && (
              <p className="mt-3 rounded-lg bg-[var(--sage)]/60 px-3 py-2 text-sm text-emerald-950/70">
                Note on file: {p.verificationNote}
              </p>
            )}

            {(
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => toggleEvidence(p.user.id)}
                  className="btn-ghost !px-4 !py-2 text-sm"
                >
                  {evidenceFor === p.user.id ? "Hide compliance evidence" : "View compliance evidence"}
                </button>
                {evidenceFor === p.user.id && (
                  <div className="mt-3 rounded-xl bg-[var(--msafi)] p-4">
                    {evidenceLoading && <p className="text-sm text-emerald-950/60">Loading…</p>}
                    {!evidenceLoading && evidence.length === 0 && (
                      <p className="text-sm text-emerald-950/60">
                        This practitioner hasn&apos;t uploaded any compliance evidence yet. Nudge them to complete Onboarding.
                      </p>
                    )}
                    {!evidenceLoading && evidence.length > 0 && (
                      <ul className="space-y-3">
                        {evidence.map((d: any) => (
                          <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                            <div className="flex-1">
                              <p className="text-sm font-semibold">{String(d.type).replaceAll("_", " ")}</p>
                              <p className="text-xs text-emerald-950/50">
                                Uploaded {new Date(d.createdAt).toLocaleDateString()}
                                {d.expiryDate ? ` · Expires ${new Date(d.expiryDate).toLocaleDateString()}` : ""}
                              </p>
                              {d.note && <p className="mt-1 text-xs text-emerald-950/60">Note: {d.note}</p>}
                            </div>
                            <StatusBadge status={d.status} />
                            <a href={`/api/files/secure/${d.fileKey}`} target="_blank" rel="noreferrer" className="btn-ghost !px-3 !py-1.5 text-xs">
                              Open
                            </a>
                            {d.status !== "APPROVED" && (
                              <button onClick={() => decideDoc(d.id, "APPROVED")} className="btn-primary !px-3 !py-1.5 text-xs">
                                Approve
                              </button>
                            )}
                            {d.status !== "REJECTED" && (
                              <button onClick={() => decideDoc(d.id, "REJECTED")} className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100">
                                Reject
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mt-4">
              <label className="label" htmlFor={`note-${p.user.id}`}>Note (optional)</label>
              <input
                id={`note-${p.user.id}`}
                className="input"
                placeholder="e.g. Licence confirmed on KMPDC register"
                value={notes[p.user.id] || ""}
                onChange={(e) => setNotes({ ...notes, [p.user.id]: e.target.value })}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className="btn-primary"
                disabled={busyId === p.user.id}
                onClick={() => decide(tab, p.user.id, "VERIFIED")}
              >
                Approve
              </button>
              <button
                className="btn-ghost"
                disabled={busyId === p.user.id}
                onClick={() => decide(tab, p.user.id, "UNDER_REVIEW")}
              >
                Mark under review
              </button>
              <button
                className="btn-ghost !text-[var(--clay)]"
                disabled={busyId === p.user.id}
                onClick={() => decide(tab, p.user.id, "REJECTED")}
              >
                Reject
              </button>
              <button
                className="btn-ghost !text-[var(--clay)]"
                disabled={busyId === p.user.id}
                onClick={() => decide(tab, p.user.id, "SUSPENDED")}
              >
                Suspend
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
