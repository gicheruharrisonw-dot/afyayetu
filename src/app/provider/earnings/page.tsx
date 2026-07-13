"use client";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/Shell";

export default function ProviderEarningsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/provider/earnings");
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Could not load earnings");
        setData(body);
      } catch (e: any) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-sm text-emerald-950/60">Loading earnings…</p>;
  if (error) return <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;

  const transactions: any[] = data?.transactions || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Earnings</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Completed patient payments and what is payable to you after platform commission.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Gross earnings" value={`KES ${Number(data?.gross || 0).toLocaleString()}`} />
        <StatCard
          label={`Platform commission (${data?.commissionPct ?? 0}%)`}
          value={`KES ${Number(data?.commission || 0).toLocaleString()}`}
        />
        <StatCard label="Net payable" value={`KES ${Number(data?.net || 0).toLocaleString()}`} />
      </div>

      {transactions.length === 0 ? (
        <div className="card p-6 text-sm text-emerald-950/60">
          No transactions yet. Earnings appear here once patients pay for appointments.
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Appointment date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">M-Pesa receipt</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-t border-emerald-900/5">
                  <td className="px-4 py-3">{t.date}</td>
                  <td className="px-4 py-3">{t.appointmentDate || "—"}</td>
                  <td className="px-4 py-3">{(t.type || "").replaceAll("_", " ")}</td>
                  <td className="px-4 py-3 font-mono text-xs">{t.receipt || "—"}</td>
                  <td className="px-4 py-3 font-semibold">KES {Number(t.amount || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-emerald-950/50">
        Payouts are settled to your M-Pesa via B2C on the production platform.
      </p>
    </div>
  );
}
