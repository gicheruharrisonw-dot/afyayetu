"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * Emergency SOS. Mounted once in the patient layout; opens when any
 * "Emergency SOS" control dispatches window event "afya:sos".
 * Surfaces the national emergency lines, the patient's own emergency
 * contacts, and a medical summary (blood group + allergies) for responders.
 * AfyaYetu is not an emergency dispatcher — it points to 999/112.
 */
export default function EmergencySOS() {
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState<any>(null);
  const [kin, setKin] = useState<any[]>([]);

  useEffect(() => {
    const openit = () => {
      setOpen(true);
      Promise.all([
        fetch("/api/me").then((r) => r.json()).catch(() => ({})),
        fetch("/api/next-of-kin").then((r) => r.json()).catch(() => ({})),
      ]).then(([m, k]) => { setMe(m.user); setKin((k.kin || []).filter((x: any) => x.isEmergency)); });
    };
    window.addEventListener("afya:sos", openit);
    return () => window.removeEventListener("afya:sos", openit);
  }, []);

  if (!open) return null;
  const p = me?.patientProfile || {};

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-label="Emergency SOS">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between bg-[var(--clay)] px-5 py-4 text-white">
          <p className="font-display text-lg font-bold">🚑 Emergency SOS</p>
          <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg px-2 py-1 text-xl hover:bg-white/15">✕</button>
        </div>

        <div className="space-y-4 p-5">
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
            For a life-threatening emergency, call now. AfyaYetu is not an emergency service.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <a href="tel:999" className="flex flex-col items-center rounded-2xl bg-[var(--clay)] px-4 py-4 text-white">
              <span className="text-2xl font-bold">999</span>
              <span className="text-xs">Police / Ambulance</span>
            </a>
            <a href="tel:112" className="flex flex-col items-center rounded-2xl bg-[var(--ink)] px-4 py-4 text-white">
              <span className="text-2xl font-bold">112</span>
              <span className="text-xs">Emergency (any network)</span>
            </a>
          </div>

          <Link href="/patient/services#AMBULANCE" onClick={() => setOpen(false)}
            className="btn-primary w-full text-sm">Book an ambulance on AfyaYetu</Link>

          {/* Medical summary for responders */}
          <div className="rounded-xl border border-emerald-900/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Show responders</p>
            <p className="mt-1 text-sm font-semibold">{me?.fullName || "—"}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-emerald-950/70">
              <span>Blood group: <strong>{p.bloodGroup || "not set"}</strong></span>
              <span>Allergies: <strong>{p.allergies || "none recorded"}</strong></span>
            </div>
            {p.chronicIllness && <p className="mt-1 text-sm text-emerald-950/70">Conditions: <strong>{p.chronicIllness}</strong></p>}
            {p.shaNumber && <p className="mt-1 text-sm text-emerald-950/70">SHA: <strong>{p.shaNumber}</strong></p>}
          </div>

          {/* Emergency contacts */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Your emergency contacts</p>
            {kin.length === 0 ? (
              <p className="mt-1 text-sm text-emerald-950/60">
                None yet. Add them under <Link href="/patient/family" onClick={() => setOpen(false)} className="font-semibold text-[var(--pine)]">Family care</Link>.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {kin.map((k) => (
                  <a key={k.id} href={`tel:${k.phone}`}
                    className="flex items-center justify-between rounded-xl border border-emerald-900/10 px-3 py-2 hover:bg-[var(--sage)]/40">
                    <span className="text-sm"><strong>{k.fullName}</strong> · {k.relationship}</span>
                    <span className="text-sm font-semibold text-[var(--pine)]">📞 {k.phone}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Dispatch helper — any button can trigger the SOS modal. */
export function openSOS() {
  window.dispatchEvent(new Event("afya:sos"));
}
