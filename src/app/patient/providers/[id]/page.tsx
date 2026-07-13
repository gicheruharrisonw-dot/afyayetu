"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function timeOptions() {
  const out: string[] = [];
  for (let h = 8; h <= 16; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
}

export default function ProviderProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [provider, setProvider] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking form
  const [visitType, setVisitType] = useState("PHYSICAL");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [reason, setReason] = useState("");
  const [forMember, setForMember] = useState("");
  const [family, setFamily] = useState<string[]>([]);
  useEffect(() => {
    (async () => {
      try {
        const [k, m, ch, el] = await Promise.all([
          (await fetch("/api/next-of-kin")).json(),
          (await fetch("/api/me")).json(),
          (await fetch("/api/children")).json(),
          (await fetch("/api/elders")).json(),
        ]);
        const opts: string[] = [];
        const pp = m.user?.patientProfile;
        if (pp?.careRelationship && pp.careRelationship !== "Not applicable — booking for myself") {
          opts.push(`My care recipient (${pp.careRelationship}${pp.careRecipientAge ? ", " + pp.careRecipientAge + " yrs" : ""})`);
        }
        for (const c of ch.children || []) opts.push(`${c.fullName} (Child, DOB ${c.dateOfBirth})`);
        for (const e2 of el.elders || []) opts.push(`${e2.fullName} (Elder)`);
        for (const kin of k.kin || []) opts.push(`${kin.fullName} (${kin.relationship})`);
        setFamily(opts);
      } catch {}
    })();
  }, []);
  const [phone, setPhone] = useState("");
  const [bookError, setBookError] = useState("");
  const [busy, setBusy] = useState(false);

  // Payment stage
  const [stage, setStage] = useState<"form" | "stk" | "success" | "failed">("form");
  const [payMode, setPayMode] = useState("");
  const [receipt, setReceipt] = useState("");
  const [failDesc, setFailDesc] = useState("");
  const bookPollRef = useRef<any>(null);

  // Chat unlock
  const [chatPanel, setChatPanel] = useState(false);
  const [chatFee, setChatFee] = useState(0);
  const [chatPhone, setChatPhone] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [chatPaying, setChatPaying] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatPollRef = useRef<any>(null);

  function stopBookPoll() {
    if (bookPollRef.current) { clearInterval(bookPollRef.current); bookPollRef.current = null; }
  }
  function stopChatPoll() {
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null; }
  }

  useEffect(() => {
    fetch(`/api/providers/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Could not load this provider");
        const d = await r.json();
        setProvider(d.provider);
      })
      .catch((e) => setError(e.message || "Something went wrong"))
      .finally(() => setLoading(false));
    return () => { stopBookPoll(); stopChatPoll(); };
  }, [id]);

  const today = new Date().toISOString().slice(0, 10);

  function feeFor(type: string) {
    if (!provider) return 0;
    if (type === "TELEMEDICINE") return provider.telemedicineFee;
    if (type === "HOME_VISIT") return provider.homeVisitFee;
    return provider.consultationFee;
  }

  function pollPayment(paymentId: string, ref: React.MutableRefObject<any>, onDone: (d: any) => void, onFail: (d: any) => void) {
    if (ref.current) clearInterval(ref.current);
    ref.current = setInterval(async () => {
      try {
        const r = await fetch(`/api/payments/${paymentId}/status`);
        if (!r.ok) return;
        const d = await r.json();
        if (d.status === "COMPLETED") {
          clearInterval(ref.current); ref.current = null;
          onDone(d);
        } else if (d.status === "FAILED") {
          clearInterval(ref.current); ref.current = null;
          onFail(d);
        }
      } catch {
        // keep polling
      }
    }, 2000);
  }

  async function book(e?: React.FormEvent) {
    e?.preventDefault();
    setBookError("");
    setBusy(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: id, type: visitType, date, time, reason, phone, forMember: forMember || null }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setBookError(data.error || "That slot is already taken — please choose another time.");
        return;
      }
      if (!res.ok) {
        setBookError(data.error || "Booking failed. Please try again.");
        return;
      }
      setPayMode(data.mode || "");
      setStage("stk");
      pollPayment(
        data.paymentId,
        bookPollRef,
        (d) => { setReceipt(d.receipt || ""); setStage("success"); },
        (d) => { setFailDesc(d.resultDesc || "Payment failed."); setStage("failed"); }
      );
    } catch {
      setBookError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function messageProvider() {
    setChatError("");
    setChatBusy(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: id }),
      });
      const data = await res.json();
      if (data.unlocked && data.conversationId) {
        router.push("/patient/messages");
        return;
      }
      if (data.requiresPayment) {
        setChatFee(data.fee || 0);
        setChatPanel(true);
        return;
      }
      if (!res.ok) setChatError(data.error || "Could not start the chat.");
    } catch {
      setChatError("Network error. Please try again.");
    } finally {
      setChatBusy(false);
    }
  }

  async function payChat() {
    setChatError("");
    setChatBusy(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: id, phone: chatPhone }),
      });
      const data = await res.json();
      if (!res.ok || !data.paymentId) {
        setChatError(data.error || "Could not start the payment.");
        return;
      }
      setChatPaying(true);
      pollPayment(
        data.paymentId,
        chatPollRef,
        () => router.push("/patient/messages"),
        (d) => { setChatPaying(false); setChatError(d.resultDesc || "Payment failed. Please try again."); }
      );
    } catch {
      setChatError("Network error. Please try again.");
    } finally {
      setChatBusy(false);
    }
  }

  if (loading) return <p className="text-sm text-emerald-950/60">Loading provider profile…</p>;
  if (error) return <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
  if (!provider) return null;

  const firstName = (provider.name || "").replace(/^Dr\.?\s+/i, "").split(" ")[0];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left column */}
      <div className="space-y-6 lg:col-span-2">
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold">{provider.name}</h1>
              <p className="mt-1 text-sm text-emerald-950/60">
                {provider.category} · {provider.specialty} · {provider.county} County
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold text-[var(--gold)]">★ {Number(provider.ratingAvg || 0).toFixed(1)}</p>
              <p className="text-xs text-emerald-950/50">({provider.ratingCount} reviews)</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="badge bg-emerald-100 text-emerald-800">
              Verified · {provider.regulatoryBody} {provider.registrationNumber}
            </span>
            <span className="badge bg-gray-100 text-gray-700">{provider.yearsExperience} yrs experience</span>
            {provider.languages && <span className="badge bg-gray-100 text-gray-700">{provider.languages}</span>}
          </div>
          {provider.biography && <p className="mt-4 text-sm leading-relaxed text-emerald-950/70">{provider.biography}</p>}
          <div className="mt-4">
            <button onClick={messageProvider} disabled={chatBusy} className="btn-ghost">
              Message {firstName}
            </button>
          </div>
          {chatPanel && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              {chatPaying ? (
                <p className="animate-pulse text-sm font-semibold text-amber-800">
                  STK push sent — enter your M-Pesa PIN on your phone…
                </p>
              ) : (
                <>
                  <p className="text-sm font-semibold text-amber-800">
                    Secure chat costs KES {Number(chatFee).toLocaleString()} for 24 hours
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      className="input max-w-xs"
                      placeholder="07XX XXX XXX"
                      value={chatPhone}
                      onChange={(e) => setChatPhone(e.target.value)}
                    />
                    <button onClick={payChat} disabled={chatBusy || !chatPhone} className="btn-primary">
                      Pay with M-Pesa
                    </button>
                  </div>
                </>
              )}
              {chatError && <p className="mt-2 text-sm text-red-700">{chatError}</p>}
            </div>
          )}
          {!chatPanel && chatError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{chatError}</p>
          )}
        </div>

        {provider.services?.length > 0 && (
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold">Services</h2>
            <ul className="mt-3 divide-y divide-emerald-900/5">
              {provider.services.map((s: any) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-xs text-emerald-950/50">{s.type.replaceAll("_", " ")} · {s.durationMin} min</p>
                  </div>
                  <p className="font-semibold text-[var(--pine-deep)]">KES {Number(s.fee).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold">Availability</h2>
          {provider.availability?.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {provider.availability.map((a: any, i: number) => (
                <li key={i} className="flex items-center justify-between">
                  <span className="font-semibold">{DAY_NAMES[a.dayOfWeek]}</span>
                  <span className="text-emerald-950/60">{a.startTime} – {a.endTime}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-emerald-950/60">No availability published yet.</p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold">Reviews</h2>
          {provider.reviews?.length ? (
            <ul className="mt-3 space-y-4">
              {provider.reviews.map((r: any, i: number) => (
                <li key={i} className="border-t border-emerald-900/5 pt-3 first:border-t-0 first:pt-0">
                  <p className="text-sm font-semibold text-[var(--gold)]">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                  {r.comment && <p className="mt-1 text-sm text-emerald-950/70">{r.comment}</p>}
                  <p className="mt-1 text-xs text-emerald-950/50">{r.reviewer} · {r.date}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-emerald-950/60">No reviews yet.</p>
          )}
        </div>
      </div>

      {/* Right column: booking */}
      <div>
        <div className="card p-6 lg:sticky lg:top-6">
          {stage === "stk" && (
            <div className="animate-pulse rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="font-semibold text-emerald-800">STK push sent — enter your M-Pesa PIN on your phone</p>
              {payMode === "SIMULATION" && (
                <p className="mt-2 text-xs text-emerald-700/70">
                  Simulation mode: no credentials configured, completing automatically…
                </p>
              )}
            </div>
          )}

          {stage === "success" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="font-display text-lg font-semibold text-emerald-800">Payment received — booking confirmed</p>
              {receipt && <p className="mt-1 text-sm text-emerald-800">M-Pesa receipt: <span className="font-semibold">{receipt}</span></p>}
              <Link href="/patient/appointments" className="btn-primary mt-4 w-full">View my appointments</Link>
            </div>
          )}

          {stage === "failed" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-red-700">Payment failed</p>
              {failDesc && <p className="mt-1 text-sm text-red-700">{failDesc}</p>}
              <button onClick={() => { setStage("form"); book(); }} className="btn-primary mt-4 w-full">
                Try again
              </button>
            </div>
          )}

          {stage === "form" && (
            <form onSubmit={book} className="space-y-4">
              <h2 className="font-display text-xl font-semibold">Book a visit</h2>
              <div>
                <span className="label">Visit type</span>
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-emerald-900/15 px-4 py-3 text-sm has-[:checked]:border-[var(--pine)] has-[:checked]:bg-[var(--sage)]/40">
                    <span className="flex items-center gap-2">
                      <input type="radio" name="visitType" value="PHYSICAL" checked={visitType === "PHYSICAL"} onChange={() => setVisitType("PHYSICAL")} className="accent-[var(--pine)]" />
                      Clinic visit
                    </span>
                    <span className="font-semibold">KES {Number(provider.consultationFee).toLocaleString()}</span>
                  </label>
                  {provider.offersTelemedicine && (
                    <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-emerald-900/15 px-4 py-3 text-sm has-[:checked]:border-[var(--pine)] has-[:checked]:bg-[var(--sage)]/40">
                      <span className="flex items-center gap-2">
                        <input type="radio" name="visitType" value="TELEMEDICINE" checked={visitType === "TELEMEDICINE"} onChange={() => setVisitType("TELEMEDICINE")} className="accent-[var(--pine)]" />
                        Video consultation
                      </span>
                      <span className="font-semibold">KES {Number(provider.telemedicineFee).toLocaleString()}</span>
                    </label>
                  )}
                  {provider.offersHomeVisits && (
                    <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-emerald-900/15 px-4 py-3 text-sm has-[:checked]:border-[var(--pine)] has-[:checked]:bg-[var(--sage)]/40">
                      <span className="flex items-center gap-2">
                        <input type="radio" name="visitType" value="HOME_VISIT" checked={visitType === "HOME_VISIT"} onChange={() => setVisitType("HOME_VISIT")} className="accent-[var(--pine)]" />
                        Home visit
                      </span>
                      <span className="font-semibold">KES {Number(provider.homeVisitFee).toLocaleString()}</span>
                    </label>
                  )}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="date">Date</label>
                <input id="date" type="date" required min={today} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="time">Time</label>
                <select id="time" className="input" value={time} onChange={(e) => setTime(e.target.value)}>
                  {timeOptions().map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="forMember">Who is this appointment for?</label>
                <select id="forMember" className="input" value={forMember} onChange={(e) => setForMember(e.target.value)}>
                  <option value="">Myself</option>
                  {family.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
                <p className="mb-2 mt-1 text-xs text-emerald-950/50">
                  Add family members under <a href="/patient/family" className="font-semibold text-[var(--pine)]">Family care</a>.
                </p>
                <label className="label" htmlFor="reason">Reason for visit</label>
                <textarea id="reason" rows={3} className="input" placeholder="Briefly describe what you need help with" value={reason} onChange={(e) => setReason(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="phone">M-Pesa phone</label>
                <input id="phone" required className="input" placeholder="07XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              {bookError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{bookError}</p>}
              <button className="btn-primary w-full" disabled={busy}>
                {busy ? "Sending…" : `Book & pay with M-Pesa · KES ${Number(feeFor(visitType)).toLocaleString()}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
