"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/Shell";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/stats");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load stats");
        setStats(data.stats);
      } catch (e: any) {
        setError(e.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading overview…</p>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5">
        <p className="text-sm font-semibold text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Operations overview</h1>
      <p className="mt-1 text-sm text-emerald-950/60">Karibu. Here is how the platform is doing today.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Patients" value={stats.totalPatients} />
        <StatCard
          label="Practitioners"
          value={stats.totalPractitioners}
          hint={`${stats.verifiedPractitioners} verified`}
        />
        <StatCard label="Facilities" value={stats.totalFacilities} />
        <StatCard label="Appointments today" value={stats.appointmentsToday} />
        <StatCard label="Completed" value={stats.completedAppointments} />
        <StatCard
          label="Revenue today"
          value={`KES ${Number(stats.revenueToday || 0).toLocaleString()}`}
        />
        <StatCard
          label="Total revenue"
          value={`KES ${Number(stats.revenueTotal || 0).toLocaleString()}`}
          hint={`${stats.transactionCount} transactions`}
        />
        <StatCard label="Suspended users" value={stats.suspendedUsers} />
      </div>

      {(stats.pendingVerification > 0 || stats.openComplaints > 0) && (
        <div className="mt-8">
          <h2 className="font-display text-xl font-semibold">Action needed</h2>
          <div className="mt-3 space-y-3">
            {stats.pendingVerification > 0 && (
              <Link
                href="/admin/verification"
                className="card block border-amber-200 bg-amber-50 p-5 transition hover:border-amber-300"
              >
                <p className="text-sm font-semibold text-amber-900">
                  {stats.pendingVerification} provider(s) awaiting licence verification
                </p>
                <p className="mt-1 text-xs text-amber-800/70">Go to the verification centre to review credentials.</p>
              </Link>
            )}
            {stats.openComplaints > 0 && (
              <Link
                href="/admin/complaints"
                className="card block border-red-200 bg-red-50 p-5 transition hover:border-red-300"
              >
                <p className="text-sm font-semibold text-red-800">
                  {stats.openComplaints} open complaint(s) need attention
                </p>
                <p className="mt-1 text-xs text-red-700/70">Review and resolve complaints from patients and providers.</p>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
