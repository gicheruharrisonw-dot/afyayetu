"use client";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export type NavItem = { href: string; label: string };

// Heartbeat: silently pings /api/presence every 60 s so other users can see
// when this account is online. Also fires immediately on mount and unmount
// so the presence dot flips quickly after sign-in.
function usePresenceHeartbeat() {
  useEffect(() => {
    const ping = () => fetch("/api/presence", { method: "POST" }).catch(() => {});
    ping();
    const id = setInterval(ping, 60_000);
    return () => clearInterval(id);
  }, []);
}

export default function Shell({
  title,
  nav,
  children,
}: {
  title: string;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  usePresenceHeartbeat();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-[var(--pine-deep)] text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:flex-col">
        <div className="kanga-strip" aria-hidden="true" />
        <div className="flex items-center justify-between px-5 py-4 md:block">
          <Link href="/" className="font-display text-2xl font-bold">AfyaYetu</Link>
          <p className="text-xs text-emerald-300 md:mt-1">{title}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active ? "bg-white/15 text-white" : "text-emerald-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-3 pb-4 md:block">
          <button onClick={logout} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-emerald-200 hover:bg-white/10">
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 px-5 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center justify-between md:hidden">
            <span className="text-sm font-semibold text-emerald-950/60">{title}</span>
            <button onClick={logout} className="text-sm font-semibold text-[var(--pine)]">Sign out</button>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-[var(--pine-deep)]">{value}</p>
      {hint && <p className="mt-1 text-xs text-emerald-950/50">{hint}</p>}
    </div>
  );
}

export const STATUS_COLORS: Record<string, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  PENDING: "bg-blue-100 text-blue-800",
  CONFIRMED: "bg-emerald-100 text-emerald-800",
  CHECKED_IN: "bg-indigo-100 text-indigo-800",
  IN_CONSULTATION: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-emerald-100 text-emerald-900",
  CANCELLED: "bg-gray-200 text-gray-700",
  DECLINED: "bg-red-100 text-red-800",
  NO_SHOW: "bg-red-100 text-red-800",
  VERIFIED: "bg-emerald-100 text-emerald-800",
  UNDER_REVIEW: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  SUSPENDED: "bg-red-100 text-red-800",
  ACTIVE: "bg-emerald-100 text-emerald-800",
  COMPLETED_PAYMENT: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800",
  ISSUED: "bg-emerald-100 text-emerald-800",
  DISPENSED: "bg-blue-100 text-blue-800",
  SUBMITTED: "bg-amber-100 text-amber-800",
  INVESTIGATING: "bg-purple-100 text-purple-800",
  RESOLVED: "bg-emerald-100 text-emerald-800",
  CLOSED: "bg-gray-200 text-gray-700",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${STATUS_COLORS[status] || "bg-gray-100 text-gray-700"}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

/* ─── Chart primitives (SVG, no external deps) ─────────────────────
   These live in the Shell module so any dashboard can use them and
   the app stays dependency-light. */

export function BarRow({ data, color = "var(--pine)" }: {
  data: { label: string; value: number }[]; color?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3 text-sm">
          <span className="w-32 shrink-0 truncate text-xs font-semibold text-emerald-950/60" title={d.label}>
            {d.label}
          </span>
          <div className="h-5 flex-1 rounded-full bg-emerald-900/5">
            <div className="flex h-5 items-center rounded-full pl-2 text-[10px] font-bold text-white"
              style={{ width: `${Math.max(6, (d.value / max) * 100)}%`, background: color }}>
              {d.value.toLocaleString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Simple SVG line chart from a series of {label, value} points. */
export function LineChart({ data, format = (v: number) => v.toLocaleString(), color = "var(--pine)" }: {
  data: { label: string; value: number }[];
  format?: (v: number) => string;
  color?: string;
}) {
  const W = 640, H = 200, P = 32;
  const max = Math.max(1, ...data.map((d) => d.value));
  const stepX = (W - P * 2) / Math.max(1, data.length - 1);
  const pts = data.map((d, i) => [P + i * stepX, H - P - (d.value / max) * (H - P * 2)] as const);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${path} L${pts[pts.length - 1][0]},${H - P} L${pts[0][0]},${H - P} Z`;
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px] w-full">
        <defs>
          <linearGradient id="chartArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.25" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1={P} x2={W - P} y1={P + (H - P * 2) * t} y2={P + (H - P * 2) * t}
            stroke="#0e57481a" strokeDasharray="3 4" />
        ))}
        <path d={area} fill="url(#chartArea)" />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r="3" fill={color} />
            <text x={p[0]} y={H - 8} textAnchor="middle" className="text-[10px]" fill="#0c1f1c99">
              {data[i].label}
            </text>
          </g>
        ))}
        <text x={P} y={P - 8} className="text-[10px]" fill="#0c1f1c99">Peak {format(max)}</text>
      </svg>
    </div>
  );
}

/** Donut chart — total in the middle, legend to the right. */
export function DonutChart({ data, total, format = (v: number) => v.toLocaleString() }: {
  data: { label: string; value: number; color?: string }[];
  total?: number;
  format?: (v: number) => string;
}) {
  const sum = (total ?? data.reduce((s, d) => s + d.value, 0)) || 1;
  const R = 60, C = 2 * Math.PI * R;
  let offset = 0;
  const palette = ["var(--pine)", "var(--gold)", "var(--clay)", "var(--pine-deep)", "#7c3aed"];
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 160 160" width="160" height="160">
        <circle cx="80" cy="80" r={R} fill="none" stroke="#0e57481a" strokeWidth="20" />
        {data.map((d, i) => {
          const dash = (d.value / sum) * C;
          const el = (
            <circle key={i} cx="80" cy="80" r={R} fill="none"
              stroke={d.color || palette[i % palette.length]}
              strokeWidth="20"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 80 80)" />
          );
          offset += dash;
          return el;
        })}
        <text x="80" y="78" textAnchor="middle" className="text-sm font-bold" fill="#0c1f1c">{format(sum)}</text>
        <text x="80" y="94" textAnchor="middle" className="text-[10px]" fill="#0c1f1c99">Total</text>
      </svg>
      <ul className="space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm"
              style={{ background: d.color || palette[i % palette.length] }} />
            <span className="font-semibold">{d.label}</span>
            <span className="text-emerald-950/50">— {format(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
