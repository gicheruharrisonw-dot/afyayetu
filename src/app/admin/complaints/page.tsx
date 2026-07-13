"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const STATUSES = ["All", "SUBMITTED", "UNDER_REVIEW", "INVESTIGATING", "RESOLVED", "CLOSED"];

const CATEGORY_COLORS: Record<string, string> = {
  SERVICE: "bg-blue-100 text-blue-800",
  BILLING: "bg-amber-100 text-amber-800",
  CONDUCT: "bg-purple-100 text-purple-800",
  PRIVACY: "bg-indigo-100 text-indigo-800",
  TECHNICAL: "bg-gray-200 text-gray-700",
  FRAUD: "bg-red-100 text-red-800",
};

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [resolutions, setResolutions] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/complaints");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load complaints");
      setComplaints(data.complaints || []);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function update(id: string, status: string) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch("/api/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, resolution: resolutions[id] || "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update complaint");
      await load();
    } catch (e: any) {
      setError(e.message || "Could not update complaint");
    } finally {
      setBusyId("");
    }
  }

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading complaints…</p>;
  }

  const filtered = filter === "All" ? complaints : complaints.filter((c: any) => c.status === filter);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Complaints</h1>
      <p className="mt-1 text-sm text-emerald-950/60">Investigate and resolve issues raised by patients and providers.</p>

      {error && (
        <div className="card mt-4 border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">{error}</p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`badge border transition ${
              filter === s
                ? "border-[var(--pine)] bg-[var(--pine)] text-white"
                : "border-emerald-900/15 bg-white text-emerald-950/70 hover:bg-[var(--sage)]"
            }`}
          >
            {s.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {filtered.length === 0 && (
          <div className="card p-6 text-sm text-emerald-950/60">No complaints in this view. Vizuri sana.</div>
        )}
        {filtered.map((c: any) => (
          <div key={c.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-semibold">{c.subject}</p>
                  <span className={`badge ${CATEGORY_COLORS[c.category] || "bg-gray-100 text-gray-700"}`}>
                    {c.category}
                  </span>
                </div>
                <p className="mt-1 text-sm text-emerald-950/60">
                  Filed by {c.filer?.fullName} ({c.filer?.role?.replaceAll("_", " ").toLowerCase()})
                  {c.against ? ` · against ${c.against.fullName}` : ""}
                  {c.createdAt ? ` · ${String(c.createdAt).slice(0, 10)}` : ""}
                </p>
              </div>
              <StatusBadge status={c.status} />
            </div>

            <p className="mt-3 text-sm text-emerald-950/80">{c.details}</p>

            {c.resolution && (
              <p className="mt-3 rounded-lg bg-[var(--sage)]/60 px-3 py-2 text-sm text-emerald-950/70">
                Resolution: {c.resolution}
              </p>
            )}

            {(c.status === "SUBMITTED" || c.status === "UNDER_REVIEW") && (
              <div className="mt-4">
                <button
                  className="btn-primary"
                  disabled={busyId === c.id}
                  onClick={() => update(c.id, "INVESTIGATING")}
                >
                  Start investigation
                </button>
              </div>
            )}

            {c.status === "INVESTIGATING" && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="label" htmlFor={`resolution-${c.id}`}>Resolution</label>
                  <textarea
                    id={`resolution-${c.id}`}
                    className="input min-h-[90px]"
                    placeholder="What was found and what action was taken"
                    value={resolutions[c.id] || ""}
                    onChange={(e) => setResolutions({ ...resolutions, [c.id]: e.target.value })}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="btn-primary"
                    disabled={busyId === c.id}
                    onClick={() => update(c.id, "RESOLVED")}
                  >
                    Resolve
                  </button>
                  <button
                    className="btn-ghost"
                    disabled={busyId === c.id}
                    onClick={() => update(c.id, "CLOSED")}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
