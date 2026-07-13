"use client";
import { useEffect, useState } from "react";
import { StatCard, BarRow, LineChart, DonutChart } from "@/components/Shell";

const PURPOSE_LABEL: Record<string, string> = {
  APPOINTMENT: "Consultations",
  CHAT_UNLOCK: "Secure chats",
  SUBSCRIPTION: "Subscriptions",
};

export default function AnalyticsView({ variant = "admin" }: { variant?: "admin" | "superadmin" }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(async (r) => {
        if (!r.ok) throw new Error("Could not load analytics");
        setData(await r.json());
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-emerald-950/60">Loading analytics…</p>;
  if (error) return <div className="card border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  if (!data) return null;

  const heading = variant === "superadmin" ? "Executive analytics" : "Business analytics";
  const subline =
    variant === "superadmin"
      ? "Live intelligence on revenue, retention and marketplace health."
      : "Live view of AfyaYetu's marketplace performance.";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">{heading}</h1>
        <p className="mt-1 text-sm text-emerald-950/60">{subline}</p>
      </div>

      {variant === "superadmin" && (
        <div className="card bg-[var(--pine-deep)] p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">Executive summary</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>
              <strong className="text-[var(--gold)]">KES {data.totalRevenue.toLocaleString()}</strong>{" "}
              processed across <strong>{data.transactionCount}</strong> transactions.
            </li>
            <li>
              <strong className="text-[var(--gold)]">{data.completionRate}%</strong> of appointments
              completed; <strong>{data.noShowRate}%</strong> no-showed.
            </li>
            <li>
              <strong className="text-[var(--gold)]">{data.repeatRate}%</strong> of patients returned
              for another visit — the retention proxy.
            </li>
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total revenue" value={`KES ${data.totalRevenue.toLocaleString()}`} hint="All-time completed payments" />
        <StatCard label="Avg. ticket" value={`KES ${data.avgTicket.toLocaleString()}`} hint="Per transaction" />
        <StatCard label="Transactions" value={data.transactionCount.toLocaleString()} />
        <StatCard label="Provider utilisation" value={`${data.utilisation}%`} hint={`${data.activeProviders} of ${data.totalProviders} providers active`} />
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Revenue &amp; bookings — last 12 months</h2>
        <div className="mt-4">
          <LineChart
            data={(data.months || []).map((m: any) => ({ label: m.label, value: m.revenue }))}
            format={(v) => "KES " + v.toLocaleString()}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-emerald-950/60">
          {data.months?.map((m: any) => (
            <span key={m.key}>
              <strong className="text-emerald-950/80">{m.label}</strong>: {m.bookings} bookings
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Top specialties by bookings</h2>
          <div className="mt-4">
            <BarRow data={(data.topSpecialties || []).map((s: any) => ({ label: s.specialty, value: s.bookings }))} />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Patients by county</h2>
          <div className="mt-4">
            <BarRow
              data={(data.patientsByCounty || []).map((c: any) => ({ label: c.county, value: c.count }))}
              color="var(--clay)"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Revenue by product</h2>
          <div className="mt-4">
            <DonutChart
              data={(data.byPurpose || []).map((p: any) => ({
                label: PURPOSE_LABEL[p.purpose] || p.purpose,
                value: p.amount,
              }))}
              format={(v) => "KES " + v.toLocaleString()}
            />
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Marketplace health</h2>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Completion</p>
              <p className="font-display text-3xl font-bold text-emerald-700">{data.completionRate}%</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">No-show</p>
              <p className="font-display text-3xl font-bold text-red-700">{data.noShowRate}%</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Repeat rate</p>
              <p className="font-display text-3xl font-bold text-[var(--gold)]">{data.repeatRate}%</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-emerald-950/60">
            Cancellations recorded: <strong>{data.cancelledCount}</strong>.
          </p>
        </div>
      </div>

      <p className="text-xs text-emerald-950/50">
        Data refreshes on page load. For historical exports contact the platform administrator.
      </p>
    </div>
  );
}
