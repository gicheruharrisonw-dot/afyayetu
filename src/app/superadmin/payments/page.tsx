"use client";
import { useEffect, useState } from "react";
import { StatCard, StatusBadge } from "@/components/Shell";

const PURPOSE_COLORS: Record<string, string> = {
  APPOINTMENT: "bg-emerald-100 text-emerald-800",
  CHAT_UNLOCK: "bg-indigo-100 text-indigo-800",
};

export default function SuperAdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/payments")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load payments");
        setPayments(data.payments || []);
      })
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading payments…</p>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
    );
  }

  const collected = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingCount = payments.filter((p) => p.status === "PENDING").length;
  const failedCount = payments.filter((p) => p.status === "FAILED").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Payments</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Every M-Pesa transaction on the platform.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={`KES ${collected.toLocaleString()}`}
          hint="completed payments"
        />
        <StatCard label="Pending" value={pendingCount} />
        <StatCard label="Failed" value={failedCount} />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Payer</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Phone</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Purpose</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr className="border-t border-emerald-900/5">
                <td colSpan={7} className="px-4 py-6 text-center text-emerald-950/50">
                  No payments recorded yet.
                </td>
              </tr>
            )}
            {payments.map((p) => {
              const d = new Date(p.createdAt);
              return (
                <tr key={p.id} className="border-t border-emerald-900/5">
                  <td className="whitespace-nowrap px-4 py-3">
                    {d.toLocaleDateString()}{" "}
                    <span className="text-emerald-950/50">
                      {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{p.user?.fullName || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3">{p.phone}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${PURPOSE_COLORS[p.purpose] || "bg-gray-100 text-gray-700"}`}>
                      {String(p.purpose || "").replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">
                    KES {Number(p.amount || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-emerald-950/70">
                    {p.mpesaReceipt ? `${p.mpesaReceipt}${p.simulated ? " (sim)" : ""}` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-emerald-950/50">
        Reconcile against the Daraja portal / PayBill statement daily.
      </p>
    </div>
  );
}
