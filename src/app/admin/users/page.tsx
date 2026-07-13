"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/Shell";

const ROLES = ["All", "PATIENT", "PRACTITIONER", "FACILITY", "ADMIN"];

const ROLE_COLORS: Record<string, string> = {
  PATIENT: "bg-emerald-100 text-emerald-800",
  PRACTITIONER: "bg-blue-100 text-blue-800",
  FACILITY: "bg-purple-100 text-purple-800",
  ADMIN: "bg-amber-100 text-amber-800",
  SUPER_ADMIN: "bg-amber-100 text-amber-900",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  async function load(query = q, roleFilter = role) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (roleFilter && roleFilter !== "All") params.set("role", roleFilter);
      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users");
      setUsers(data.users || []);
      setError("");
    } catch (e: any) {
      setError(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("", "All");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    load();
  }

  async function toggleStatus(user: any) {
    const action = user.status === "SUSPENDED" ? "ACTIVATE" : "SUSPEND";
    if (action === "SUSPEND" && !confirm(`Suspend ${user.fullName}? They will lose access immediately.`)) {
      return;
    }
    setBusyId(user.id);
    setActionError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update user");
      await load();
    } catch (e: any) {
      setActionError(e.message || "Could not update user");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Users</h1>
      <p className="mt-1 text-sm text-emerald-950/60">Search accounts, suspend bad actors, restore access.</p>

      <form onSubmit={search} className="mt-5 flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label className="label" htmlFor="q">Search</label>
          <input
            id="q"
            className="input"
            placeholder="Name, email or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="role">Role</label>
          <select id="role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r === "All" ? "All roles" : r}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary">Search</button>
      </form>

      {error && (
        <div className="card mt-4 border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">{error}</p>
        </div>
      )}
      {actionError && <p className="mt-3 text-sm font-semibold text-red-700">{actionError}</p>}

      {loading ? (
        <p className="mt-5 text-sm text-emerald-950/60">Loading users…</p>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Joined</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr className="border-t border-emerald-900/5">
                  <td colSpan={7} className="px-4 py-6 text-center text-emerald-950/60">
                    No users match this search.
                  </td>
                </tr>
              )}
              {users.map((u: any) => (
                <tr key={u.id} className="border-t border-emerald-900/5">
                  <td className="px-4 py-3 font-semibold">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${ROLE_COLORS[u.role] || "bg-gray-100 text-gray-700"}`}>
                      {u.role.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-4 py-3 text-emerald-950/70">
                    {u.createdAt ? String(u.createdAt).slice(0, 10) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      className={`text-sm font-semibold disabled:opacity-50 ${
                        u.status === "SUSPENDED" ? "text-[var(--pine)]" : "text-[var(--clay)]"
                      }`}
                      disabled={busyId === u.id}
                      onClick={() => toggleStatus(u)}
                    >
                      {u.status === "SUSPENDED" ? "Activate" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
