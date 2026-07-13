"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const CANCELLABLE = ["PENDING_PAYMENT", "PENDING", "CONFIRMED"];

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Inline rate form
  const [rateId, setRateId] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  // Inline report form
  const [reportId, setReportId] = useState("");
  const [category, setCategory] = useState("SERVICE");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/appointments");
      if (!res.ok) throw new Error("Could not load appointments");
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function cancel(id: string) {
    if (!confirm("Cancel this appointment?")) return;
    setBusy(true);
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    setBusy(false);
    if (res.ok) {
      setToast("Appointment cancelled.");
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Could not cancel the appointment");
    }
  }

  async function submitRating(id: string) {
    if (!rating) return;
    setBusy(true);
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    setBusy(false);
    if (res.ok) {
      setToast("Asante — your review helps others find good care.");
      setRateId(""); setRating(0); setComment("");
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Could not save your review");
    }
  }

  async function submitReport(a: any) {
    setBusy(true);
    const res = await fetch("/api/complaints", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category,
        subject,
        details,
        againstId: a.providerId || a.provider?.id,
      }),
    });
    setBusy(false);
    if (res.ok) {
      setToast("Your concern has been submitted. Our team will review it and follow up.");
      setReportId(""); setSubject(""); setDetails(""); setCategory("SERVICE");
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Could not submit your concern");
    }
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading appointments…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Appointments</h1>
        <p className="mt-1 text-sm text-emerald-950/60">Your bookings, payments and visit history.</p>
      </div>

      {toast && (
        <div className="card border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{toast}</div>
      )}
      {error && <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {appointments.length === 0 && !error ? (
        <div className="card p-10 text-center">
          <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No appointments yet</p>
          <p className="mt-1 text-sm text-emerald-950/60">Book your first visit from the Find care page.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Provider</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">When</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Fee</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <FragmentRow
                  key={a.id}
                  a={a}
                  busy={busy}
                  rateId={rateId} setRateId={setRateId}
                  rating={rating} setRating={setRating}
                  comment={comment} setComment={setComment}
                  reportId={reportId} setReportId={setReportId}
                  category={category} setCategory={setCategory}
                  subject={subject} setSubject={setSubject}
                  details={details} setDetails={setDetails}
                  cancel={cancel}
                  submitRating={submitRating}
                  submitReport={submitReport}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FragmentRow(props: any) {
  const {
    a, busy,
    rateId, setRateId, rating, setRating, comment, setComment,
    reportId, setReportId, category, setCategory, subject, setSubject, details, setDetails,
    cancel, submitRating, submitReport,
  } = props;

  const receipt = a.payments?.[0]?.mpesaReceipt;
  const canCancel = CANCELLABLE.includes(a.status);
  const canRate = a.status === "COMPLETED" && !a.review;
  const formOpen = rateId === a.id || reportId === a.id;

  return (
    <>
      <tr className="border-t border-emerald-900/5">
        <td className="px-4 py-3">
          <p className="font-semibold">{a.provider?.fullName}</p>
          <p className="text-xs text-emerald-950/50">{a.provider?.practitionerProfile?.specialty}</p>
        </td>
        <td className="px-4 py-3 text-emerald-950/70">{String(a.type || "").replaceAll("_", " ")}</td>
        <td className="px-4 py-3 text-emerald-950/70">{a.date} {a.time}</td>
        <td className="px-4 py-3">
          <p className="font-semibold">KES {Number(a.fee || 0).toLocaleString()}</p>
          {receipt && <p className="text-xs text-emerald-950/50">Receipt {receipt}</p>}
        </td>
        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
        <td className="px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {canCancel && (
              <button onClick={() => cancel(a.id)} disabled={busy} className="text-sm font-semibold text-red-700 hover:underline">
                Cancel
              </button>
            )}
            {canRate && (
              <button
                onClick={() => { setRateId(rateId === a.id ? "" : a.id); setReportId(""); setRating(0); setComment(""); }}
                className="text-sm font-semibold text-[var(--pine)] hover:underline"
              >
                Rate visit
              </button>
            )}
            <button
              onClick={() => { setReportId(reportId === a.id ? "" : a.id); setRateId(""); }}
              className="text-sm font-semibold text-emerald-950/50 hover:underline"
            >
              Report a concern
            </button>
          </div>
        </td>
      </tr>
      {formOpen && (
        <tr className="border-t border-emerald-900/5 bg-[var(--msafi)]">
          <td colSpan={6} className="px-4 py-4">
            {rateId === a.id && (
              <div className="max-w-md space-y-3">
                <p className="text-sm font-semibold">How was your visit with {a.provider?.fullName}?</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      className={`text-2xl transition ${n <= rating ? "text-[var(--gold)]" : "text-gray-300 hover:text-[var(--gold)]"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  className="input"
                  placeholder="Optional comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <div className="flex gap-2">
                  <button onClick={() => submitRating(a.id)} disabled={busy || !rating} className="btn-primary px-4 py-2 text-sm">
                    Submit review
                  </button>
                  <button onClick={() => setRateId("")} className="btn-ghost px-4 py-2 text-sm">Cancel</button>
                </div>
              </div>
            )}
            {reportId === a.id && (
              <div className="max-w-md space-y-3">
                <p className="text-sm font-semibold">Report a concern about this visit</p>
                <div>
                  <label className="label">Category</label>
                  <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="SERVICE">Service</option>
                    <option value="BILLING">Billing</option>
                    <option value="CONDUCT">Conduct</option>
                    <option value="PRIVACY">Privacy</option>
                  </select>
                </div>
                <div>
                  <label className="label">Subject</label>
                  <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief summary" />
                </div>
                <div>
                  <label className="label">Details</label>
                  <textarea rows={3} className="input" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="What happened?" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => submitReport(a)}
                    disabled={busy || !subject || !details}
                    className="btn-primary px-4 py-2 text-sm"
                  >
                    Submit concern
                  </button>
                  <button onClick={() => setReportId("")} className="btn-ghost px-4 py-2 text-sm">Cancel</button>
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
