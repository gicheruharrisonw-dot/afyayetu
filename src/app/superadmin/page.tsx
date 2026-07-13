"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/Shell";

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load stats");
        setStats(data);
      })
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading platform intelligence…</p>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Executive dashboard</h1>
        <p className="mt-1 text-sm text-emerald-950/60">Live platform intelligence</p>
      </div>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-emerald-950/50">
          Revenue
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-6 md:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">
              Total revenue
            </p>
            <p className="mt-2 font-display text-4xl font-semibold text-[var(--pine-deep)]">
              KES {Number(stats.revenueTotal || 0).toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-emerald-950/50">
              all-time verified M-Pesa collections
            </p>
          </div>
          <StatCard
            label="Revenue today"
            value={`KES ${Number(stats.revenueToday || 0).toLocaleString()}`}
          />
          <StatCard label="Transactions" value={stats.transactionCount ?? 0} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-emerald-950/50">
          Operations
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Patients" value={stats.totalPatients ?? 0} />
          <StatCard
            label="Practitioners"
            value={stats.totalPractitioners ?? 0}
            hint={`${stats.verifiedPractitioners ?? 0} of ${stats.totalPractitioners ?? 0} verified`}
          />
          <StatCard label="Facilities" value={stats.totalFacilities ?? 0} />
          <StatCard label="Appointments today" value={stats.appointmentsToday ?? 0} />
          <StatCard label="Completed" value={stats.completedAppointments ?? 0} />
          <StatCard label="Cancelled" value={stats.cancelledAppointments ?? 0} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-emerald-950/50">
          Trust &amp; safety
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/admin/verification" className="block">
            <StatCard
              label="Pending verification"
              value={stats.pendingVerification ?? 0}
              hint="Open the verification centre"
            />
          </Link>
          <Link href="/admin/complaints" className="block">
            <StatCard
              label="Open complaints"
              value={stats.openComplaints ?? 0}
              hint="Review open complaints"
            />
          </Link>
          <Link href="/admin/users" className="block">
            <StatCard
              label="Suspended users"
              value={stats.suspendedUsers ?? 0}
              hint="Manage user accounts"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
