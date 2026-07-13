"use client";
import { useEffect, useState } from "react";

const KNOWN: Record<
  string,
  { label: string; type: "number" | "text"; min?: number; max?: number; hint?: string }
> = {
  platformCommissionPct: {
    label: "Platform commission (%)",
    type: "number",
    min: 0,
    max: 50,
    hint: "Percentage retained from each transaction.",
  },
  chatUnlockFee: {
    label: "Secure chat unlock fee (KES)",
    type: "number",
    min: 0,
    hint: "Amount patients pay to unlock a secure chat.",
  },
  chatUnlockHours: {
    label: "Chat unlock window (hours)",
    type: "number",
    min: 0,
    hint: "How long a paid chat stays open.",
  },
};

export default function SuperAdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load settings");
        const list = data.settings || [];
        setSettings(list);
        const initial: Record<string, string> = {};
        for (const s of list) initial[s.key] = String(s.value ?? "");
        setValues(initial);
      })
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function save(key: string) {
    setBusyKey(key);
    setSaved((prev) => ({ ...prev, [key]: false }));
    setRowErrors((prev) => ({ ...prev, [key]: "" }));
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: values[key] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save setting");
      setSaved((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => setSaved((prev) => ({ ...prev, [key]: false })), 2500);
    } catch (e: any) {
      setRowErrors((prev) => ({ ...prev, [key]: e.message }));
    } finally {
      setBusyKey("");
    }
  }

  if (loading) {
    return <p className="text-sm text-emerald-950/60">Loading settings…</p>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">System settings</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Platform-wide configuration for fees and commissions.
        </p>
      </div>

      <div className="space-y-4">
        {settings.length === 0 && (
          <div className="card p-5 text-sm text-emerald-950/50">No settings found.</div>
        )}
        {settings.map((s) => {
          const known = KNOWN[s.key];
          return (
            <div key={s.key} className="card p-5">
              <label className="label" htmlFor={`setting-${s.key}`}>
                {known ? known.label : s.key}
              </label>
              {known?.hint && (
                <p className="mb-2 text-xs text-emerald-950/50">{known.hint}</p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id={`setting-${s.key}`}
                  type={known?.type === "number" ? "number" : "text"}
                  min={known?.min}
                  max={known?.max}
                  className="input max-w-xs"
                  value={values[s.key] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [s.key]: e.target.value }))
                  }
                />
                <button
                  className="btn-primary"
                  disabled={busyKey === s.key}
                  onClick={() => save(s.key)}
                >
                  {busyKey === s.key ? "Saving…" : "Save"}
                </button>
                {saved[s.key] && (
                  <span className="text-sm font-semibold text-[var(--pine)]">Saved</span>
                )}
              </div>
              {rowErrors[s.key] && (
                <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {rowErrors[s.key]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-emerald-950/50">
        Changes apply immediately to new transactions. All changes are audit-logged.
      </p>
    </div>
  );
}
