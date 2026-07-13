"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard, StatusBadge } from "@/components/Shell";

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
  const next = [...upcoming].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Karibu, {firstName}</h1>
        <p className="mt-1 text-sm text-emerald-950/60">Here is a quick look at your care today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming appointments" value={upcoming.length} hint="Pending or confirmed" />
        <StatCard label="Completed visits" value={completed.length} />
        <StatCard label="Active prescriptions" value={activeRx.length} />
      </div>

      {next && (
        <div className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Next appointment</p>
              <p className="mt-1 font-display text-xl font-semibold text-[var(--pine-deep)]">
                {next.provider?.fullName}
              </p>
              <p className="text-sm text-emerald-950/60">
                {next.provider?.practitionerProfile?.specialty || "General"} · {next.date} at {next.time}
              </p>
            </div>
            <StatusBadge status={next.status} />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/patient/search" className="card p-5 transition hover:border-[var(--pine)]/40 hover:shadow-md">
          <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Find care</p>
          <p className="mt-1 text-sm text-emerald-950/60">Search verified doctors and book a visit.</p>
        </Link>
        <Link href="/patient/records" className="card p-5 transition hover:border-[var(--pine)]/40 hover:shadow-md">
          <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Records</p>
          <p className="mt-1 text-sm text-emerald-950/60">Your medical records and prescriptions.</p>
        </Link>
        <Link href="/patient/messages" className="card p-5 transition hover:border-[var(--pine)]/40 hover:shadow-md">
          <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">Messages</p>
          <p className="mt-1 text-sm text-emerald-950/60">Secure chats with your clinicians.</p>
        </Link>
      </div>

      <div className="card p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Your profile</p>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-emerald-950/50">County</dt>
            <dd className="font-semibold">{profile.county || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-emerald-950/50">Blood group</dt>
            <dd className="font-semibold">{profile.bloodGroup || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-emerald-950/50">SHA number</dt>
            <dd className="font-semibold">{profile.shaNumber || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-emerald-950/50">Allergies</dt>
            <dd className="font-semibold">{profile.allergies || "None recorded"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-emerald-950/50">
          Your records are private and every access is audit-logged.
        </p>
      </div>
    </div>
  );
}
