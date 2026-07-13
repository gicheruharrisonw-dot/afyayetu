"use client";
import { useEffect, useState } from "react";
import { StatCard, StatusBadge } from "@/components/Shell";

const ACTIONS: Record<string, { label: string; next: string; primary?: boolean }[]> = {
  PENDING: [
    { label: "Confirm", next: "CONFIRMED", primary: true },
    { label: "Decline", next: "DECLINED" },
  ],
  CONFIRMED: [
    { label: "Check in", next: "CHECKED_IN", primary: true },
    { label: "No show", next: "NO_SHOW" },
  ],
  CHECKED_IN: [{ label: "Start consultation", next: "IN_CONSULTATION", primary: true }],
  IN_CONSULTATION: [{ label: "Complete", next: "COMPLETED", primary: true }],
};

const emptyItem = () => ({ medication: "", dosage: "", frequency: "", durationDays: 5, instructions: "" });

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function ProviderDashboardPage() {
  const [me, setMe] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  // Prescription form state (one open form at a time)
  const [rxFor, setRxFor] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [items, setItems] = useState<any[]>([emptyItem()]);
  const [rxBusy, setRxBusy] = useState(false);
  const [rxIssued, setRxIssued] = useState<string[]>([]);

  // Patient medical documents (opened per-appointment)
  const [docsFor, setDocsFor] = useState("");
  const [patientDocs, setPatientDocs] = useState<any[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);

  async function togglePatientDocs(appt: any) {
    if (docsFor === appt.id) {
      setDocsFor("");
      setPatientDocs([]);
      return;
    }
    setDocsFor(appt.id);
    setDocsLoading(true);
    setPatientDocs([]);
    try {
      const res = await fetch(`/api/medical-docs?patientId=${appt.patient?.id || appt.patientId}`);
      const data = await res.json();
      if (res.ok) setPatientDocs(data.documents || []);
      else setError(data.error || "Could not load patient documents");
    } finally {
      setDocsLoading(false);
    }
  }

  async function loadAppointments() {
    const res = await fetch("/api/appointments");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not load appointments");
    setAppointments(data.appointments || []);
  }

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/me");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load your account");
        setMe(data.user);
        await loadAppointments();
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function setStatus(id: string, status: string) {
    setBusyId(id);
    setError("");
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    setBusyId("");
    if (!res.ok) return setError(data.error || "Could not update appointment");
    try {
      await loadAppointments();
    } catch (e: any) {
      setError(e.message || "Could not refresh appointments");
    }
  }

  function toggleRx(id: string) {
    if (rxFor === id) return setRxFor("");
    setRxFor(id);
    setDiagnosis("");
    setItems([emptyItem()]);
  }

  function updateItem(index: number, field: string, value: string) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  }

  async function issuePrescription(e: React.FormEvent, appointmentId: string) {
    e.preventDefault();
    setRxBusy(true);
    setError("");
    const res = await fetch("/api/prescriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointmentId,
        diagnosis,
        items: items.map((it) => ({ ...it, durationDays: Number(it.durationDays) || 0 })),
      }),
    });
    const data = await res.json();
    setRxBusy(false);
    if (!res.ok) return setError(data.error || "Could not issue prescription");
    setRxIssued((prev) => [...prev, appointmentId]);
    setRxFor("");
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading your dashboard…</p>;

  const profile = me?.practitionerProfile || me?.facilityProfile;
  const today = todayString();
  const sorted = [...appointments].sort((a, b) =>
    `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)
  );
  const fee = me?.practitionerProfile ? me.practitionerProfile.consultationFee : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Karibu, {me?.fullName || "provider"}</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          {me?.practitionerProfile
            ? me.practitionerProfile.specialty
            : me?.facilityProfile
            ? me.facilityProfile.facilityType
            : "Your practice at a glance"}
        </p>
      </div>

      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {profile && profile.verification !== "VERIFIED" && (
        <div className="card border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your account is pending verification — you will not appear in patient search until an
          administrator approves your licence.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Today" value={appointments.filter((a) => a.date === today).length} />
        <StatCard
          label="Awaiting confirmation"
          value={appointments.filter((a) => a.status === "PENDING").length}
        />
        <StatCard label="Completed" value={appointments.filter((a) => a.status === "COMPLETED").length} />
        <StatCard
          label="Fee (KES)"
          value={fee != null ? fee.toLocaleString() : "—"}
          hint={fee != null ? "Standard consultation" : undefined}
        />
      </div>

      <div>
        <h2 className="font-display text-xl font-semibold">Appointments</h2>
        {sorted.length === 0 ? (
          <div className="card mt-3 p-6 text-sm text-emerald-950/60">
            No appointments yet. Bookings will appear here as soon as patients pay.
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {sorted.map((appt) => {
              const paid = (appt.payments || []).find((p: any) => p.status === "COMPLETED");
              const actions = ACTIONS[appt.status] || [];
              return (
                <div key={appt.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {appt.patient?.fullName}{" "}
                        <span className="font-normal text-emerald-950/50">· {appt.patient?.phone}</span>
                      </p>
                      <p className="mt-1 text-sm text-emerald-950/70">{appt.forMember ? `For ${appt.forMember} — ` : ""}{appt.reason || "No reason given"}</p>
                      <p className="mt-1 text-xs text-emerald-950/50">
                        {appt.type?.replaceAll("_", " ")} · {appt.date} at {appt.time} · KES{" "}
                        {Number(appt.fee || 0).toLocaleString()}
                        {paid?.mpesaReceipt ? ` · M-Pesa ${paid.mpesaReceipt}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={appt.status} />
                  </div>

                  {(actions.length > 0 || appt.status === "COMPLETED") && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {actions.map((action) => (
                        <button
                          key={action.next}
                          onClick={() => setStatus(appt.id, action.next)}
                          disabled={busyId === appt.id}
                          className={`${action.primary ? "btn-primary" : "btn-ghost"} !px-4 !py-2 text-sm`}
                        >
                          {busyId === appt.id ? "Updating…" : action.label}
                        </button>
                      ))}
                      {appt.status === "COMPLETED" &&
                        (rxIssued.includes(appt.id) ? (
                          <span className="badge bg-emerald-100 text-emerald-800">Prescription issued</span>
                        ) : (
                          <button onClick={() => toggleRx(appt.id)} className="btn-ghost !px-4 !py-2 text-sm">
                            {rxFor === appt.id ? "Close prescription form" : "Issue prescription"}
                          </button>
                        ))}
                      {["CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED"].includes(appt.status) && (
                        <button onClick={() => togglePatientDocs(appt)} className="btn-ghost !px-4 !py-2 text-sm">
                          {docsFor === appt.id ? "Hide patient documents" : "View patient documents"}
                        </button>
                      )}
                    </div>
                  )}

                  {docsFor === appt.id && (
                    <div className="mt-4 rounded-xl bg-[var(--msafi)] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">
                        Documents shared by {appt.patient?.fullName}
                      </p>
                      {docsLoading && <p className="mt-2 text-sm text-emerald-950/60">Loading…</p>}
                      {!docsLoading && patientDocs.length === 0 && (
                        <p className="mt-2 text-sm text-emerald-950/60">No documents uploaded.</p>
                      )}
                      {!docsLoading && patientDocs.length > 0 && (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {patientDocs.map((d) => {
                            const url = `/api/files/secure/${d.fileKey}`;
                            const isImage = (d.mimeType || "").startsWith("image/");
                            return (
                              <a key={d.id} href={url} target="_blank" rel="noreferrer" className="card overflow-hidden hover:shadow-md">
                                {isImage ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img src={url} alt={d.title} className="h-28 w-full bg-emerald-950/5 object-cover" />
                                ) : (
                                  <div className="flex h-28 w-full items-center justify-center bg-emerald-950/5">
                                    <span className="badge bg-emerald-100 text-emerald-800">PDF</span>
                                  </div>
                                )}
                                <div className="p-3">
                                  <p className="text-sm font-semibold text-[var(--pine-deep)]">{d.title}</p>
                                  <p className="text-xs text-emerald-950/50">
                                    {String(d.type).replaceAll("_", " ")} · {new Date(d.createdAt).toLocaleDateString()}
                                  </p>
                                  {d.notes && <p className="mt-1 text-xs text-emerald-950/70">{d.notes}</p>}
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {rxFor === appt.id && !rxIssued.includes(appt.id) && (
                    <form
                      onSubmit={(e) => issuePrescription(e, appt.id)}
                      className="mt-4 space-y-4 rounded-xl bg-[var(--msafi)] p-4"
                    >
                      <div>
                        <label className="label" htmlFor={`diagnosis-${appt.id}`}>Diagnosis</label>
                        <input
                          id={`diagnosis-${appt.id}`}
                          required
                          className="input"
                          value={diagnosis}
                          onChange={(e) => setDiagnosis(e.target.value)}
                          placeholder="e.g. Upper respiratory tract infection"
                        />
                      </div>
                      {items.map((item, i) => (
                        <div key={i} className="grid gap-3 md:grid-cols-5">
                          <div>
                            <label className="label">Medication</label>
                            <input
                              required
                              className="input"
                              value={item.medication}
                              onChange={(e) => updateItem(i, "medication", e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="label">Dosage</label>
                            <input
                              required
                              className="input"
                              value={item.dosage}
                              onChange={(e) => updateItem(i, "dosage", e.target.value)}
                              placeholder="500 mg"
                            />
                          </div>
                          <div>
                            <label className="label">Frequency</label>
                            <input
                              required
                              className="input"
                              value={item.frequency}
                              onChange={(e) => updateItem(i, "frequency", e.target.value)}
                              placeholder="3 times daily"
                            />
                          </div>
                          <div>
                            <label className="label">Duration (days)</label>
                            <input
                              type="number"
                              min={1}
                              required
                              className="input"
                              value={item.durationDays}
                              onChange={(e) => updateItem(i, "durationDays", e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="label">Instructions</label>
                            <input
                              className="input"
                              value={item.instructions}
                              onChange={(e) => updateItem(i, "instructions", e.target.value)}
                              placeholder="After meals"
                            />
                          </div>
                        </div>
                      ))}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setItems((prev) => [...prev, emptyItem()])}
                          className="btn-ghost !px-4 !py-2 text-sm"
                        >
                          Add medication
                        </button>
                        <button type="submit" disabled={rxBusy} className="btn-primary !px-4 !py-2 text-sm">
                          {rxBusy ? "Issuing…" : "Issue prescription"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
