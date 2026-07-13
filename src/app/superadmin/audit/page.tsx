"use client";
import { useEffect, useState } from "react";

export default function SuperAdminAuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetch("/api/admin/audit")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load audit logs");
        setLogs(data.logs || []);
      })
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading audit trail…</p>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
    );
  }

  const q = filter.trim().toLowerCase();
  const visible = q
    ? logs.filter((log) => {
        const actor = log.user ? `${log.user.fullName} ${log.user.role}` : "System";
        return (
          (log.action || "").toLowerCase().includes(q) ||
          actor.toLowerCase().includes(q) ||
          (log.detail || "").toLowerCase().includes(q)
        );
      })
    : logs;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Audit trail</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Every administrative and clinical-access action is recorded (Kenya Data Protection
          Act, 2019).
        </p>
      </div>

      <div>
        <label className="label" htmlFor="audit-filter">Filter</label>
        <input
          id="audit-filter"
          type="text"
          className="input max-w-md"
          placeholder="Search by action, actor or detail…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Timestamp</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Actor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Action</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Entity</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Detail</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr className="border-t border-emerald-900/5">
                <td colSpan={5} className="px-4 py-6 text-center text-emerald-950/50">
                  {q ? "No log entries match your filter." : "No audit entries yet."}
                </td>
              </tr>
            )}
            {visible.map((log) => (
              <tr key={log.id} className="border-t border-emerald-900/5">
                <td className="whitespace-nowrap px-4 py-3 text-emerald-950/70">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  {log.user ? (
                    <>
                      <span className="font-semibold">{log.user.fullName}</span>{" "}
                      <span className="text-xs text-emerald-950/50">
                        {String(log.user.role || "").replaceAll("_", " ")}
                      </span>
                    </>
                  ) : (
                    <span className="text-emerald-950/50">System</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                <td className="px-4 py-3 text-emerald-950/70">
                  {log.entity || "—"}
                </td>
                <td className="px-4 py-3 text-emerald-950/70">{log.detail || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
