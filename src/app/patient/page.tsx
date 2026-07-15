"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard, StatusBadge } from "@/components/Shell";
import { openSOS } from "@/components/EmergencySOS";

export default function PatientDashboard() {
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [meRes, apptRes, rxRes] = await Promise.all([
          fetch("/api/me"),
          fetch("/api/appointments"),
          fetch("/api/prescriptions"),
        ]);
        if (!meRes.ok) throw new Error("Could not load your profile");
        if (!apptRes.ok) throw new Error("Could not load appointments");
        const me = await meRes.json();
        const appts = await apptRes.json();
        const rx = rxRes.ok ? await rxRes.json() : { prescriptions: [] };
        setUser(me.user);
        setAppointments(appts.appointments || []);
        setPrescriptions(rx.prescriptions || []);
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-sm text-emerald-950/60">Loading your dashboard…</p>;
  if (error) return <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  const firstName = (user?.fullName || "").split(" ")[0];
  const profile = user?.patientProfile || {};
  const upcoming = appointments.filter((a) => a.status === "PENDING" || a.status === "CONFIRMED");
  const completed = appointments.filter((a) => a.status === "COMPLETED");
  const activeRx = prescriptions.filter((p) => p.status === "ISSUED" || p.status === "DISPENSED");
  const unpaid = appointments.filter((a) => a.status === "PENDING_PAYMENT");
  const outstanding = unpaid.reduce((s, a) => s + Number(a.fee || 0), 0);
  const next = [...upcoming].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];

  const today = new Date().toISOString().slice(0, 10);
  const meds = activeRx.flatMap((rx: any) => (rx.items || []).map((i: any) => ({ ...i, by: rx.prescriber?.fullName })));

  // Health alerts
  const alerts: { tone: "red" | "amber" | "blue"; text: string; href: string; cta: string }[] = [];
  if (unpaid.length) alerts.push({ tone: "amber", text: `${unpaid.length} appointment${unpaid.length > 1 ? "s" : ""} awaiting M-Pesa payment (KES ${outstanding.toLocaleString()}).`, href: "/patient/appointments", cta: "Pay now" });
  if (next && next.date === today) alerts.push({ tone: "blue", text: `You have an appointment today at ${next.time} with ${next.provider?.fullName}.`, href: "/patient/appointments", cta: "View" });
  if (!profile.bloodGroup || !profile.allergies) alerts.push({ tone: "blue", text: "Add your blood group and allergies so responders have them in an emergency.", href: "/patient/profile", cta: "Update profile" });

  const QUICK = [
    { href: "/patient/search", label: "Find care", icon: "🔍", desc: "Search verified doctors & book" },
    { href: "/patient/ehealth", label: "eHealth", icon: "💻", desc: "Telehealth, online doctors, services" },
    { href: "/patient/records", label: "Records", icon: "📋", desc: "Records, prescriptions, documents" },
    { href: "/patient/services", label: "Other services", icon: "🩺", desc: "Ambulance, pharmacy, lab, DNA…" },
    { href: "/patient/request-care", label: "Request care", icon: "🏠", desc: "Home, personal, rehab & specialist care" },
    { href: "/patient/childcare", label: "Child & maternal", icon: "👶", desc: "Immunisations & child health" },
    { href: "/patient/family", label: "Family care", icon: "👨‍👩‍👧", desc: "Dependants & emergency contacts" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Karibu, {firstName}</h1>
          <p className="mt-1 text-sm text-emerald-950/60">Here is a quick look at your care today.</p>
        </div>
        <button onClick={openSOS}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--clay)] px-4 py-2.5 font-bold text-white shadow-sm transition hover:brightness-110">
          🚑 Emergency SOS
        </button>
      </div>

      {/* Health summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming appointments" value={upcoming.length} hint="Pending or confirmed" />
        <StatCard label="Completed visits" value={completed.length} />
        <StatCard label="Active prescriptions" value={activeRx.length} />
        <StatCard label="Outstanding" value={`KES ${outstanding.toLocaleString()}`} hint={unpaid.length ? `${unpaid.length} to pay` : "All settled"} />
      </div>

      {/* Health alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Health alerts</p>
          {alerts.map((a, i) => (
            <div key={i} className={`card flex flex-wrap items-center justify-between gap-2 p-4 ${
              a.tone === "amber" ? "border-amber-200 bg-amber-50" : a.tone === "red" ? "border-red-200 bg-red-50" : "border-blue-200 bg-blue-50"}`}>
              <p className="text-sm text-emerald-950/80">{a.text}</p>
              <Link href={a.href} className="btn-ghost !px-3 !py-1.5 text-xs">{a.cta}</Link>
            </div>
          ))}
        </div>
      )}

      {next && (
        <div className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Next appointment</p>
              <p className="mt-1 font-display text-xl font-semibold text-[var(--pine-deep)]">{next.provider?.fullName}</p>
              <p className="text-sm text-emerald-950/60">
                {next.provider?.practitionerProfile?.specialty || "General"} · {next.date} at {next.time}
                {next.forMember ? ` · for ${next.forMember}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={next.status} />
              <Link href="/patient/appointments" className="btn-ghost !px-3 !py-1.5 text-xs">Manage</Link>
            </div>
          </div>
        </div>
      )}

      {/* Medication reminders */}
      {meds.length > 0 && (
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Medication reminders</p>
          <ul className="mt-2 divide-y divide-emerald-900/5">
            {meds.slice(0, 4).map((m: any, i: number) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span><strong>{m.medication}</strong> — {m.dosage}, {m.frequency}</span>
                <span className="text-xs text-emerald-950/50">by {m.by}</span>
              </li>
            ))}
          </ul>
          <Link href="/patient/records" className="mt-2 inline-block text-sm font-semibold text-[var(--pine)]">View all prescriptions →</Link>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Quick actions</p>
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK.map((q) => (
            <Link key={q.label} href={q.href} className="card flex items-start gap-3 p-4 transition hover:border-[var(--pine)]/40 hover:shadow-md">
              <span className="text-2xl">{q.icon}</span>
              <span>
                <span className="block font-display text-base font-semibold text-[var(--pine-deep)]">{q.label}</span>
                <span className="block text-xs text-emerald-950/60">{q.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Profile summary */}
      <div className="card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Your profile</p>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-xs text-emerald-950/50">County</dt><dd className="font-semibold">{profile.county || "—"}</dd></div>
          <div><dt className="text-xs text-emerald-950/50">Blood group</dt><dd className="font-semibold">{profile.bloodGroup || "—"}</dd></div>
          <div><dt className="text-xs text-emerald-950/50">SHA number</dt><dd className="font-semibold">{profile.shaNumber || "—"}</dd></div>
          <div><dt className="text-xs text-emerald-950/50">Allergies</dt><dd className="font-semibold">{profile.allergies || "None recorded"}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-emerald-950/50">Your records are private and every access is audit-logged.</p>
      </div>
    </div>
  );
}
