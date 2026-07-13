import Link from "next/link";
import type { ReactNode } from "react";

/* Shared UI primitives. Styling comes from the @layer components classes in
 * globals.css (btn-primary, card, input, label, badge, table-base). */

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle ? <p className="text-ink/60 mt-1 max-w-2xl">{subtitle}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
}) {
  const tones = {
    default: "text-ink",
    good: "text-afya-600",
    warn: "text-sun",
    bad: "text-alert",
  } as const;
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</p>
      <p className={`text-3xl font-display font-bold mt-1.5 ${tones[tone]}`}>{value}</p>
      {hint ? <p className="text-xs text-ink/50 mt-1">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card p-10 text-center">
      <h3 className="font-display font-semibold text-lg">{title}</h3>
      <p className="text-ink/60 mt-1.5 max-w-md mx-auto">{body}</p>
      {action ? (
        <Link href={action.href} className="btn-primary mt-5">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

const STATUS_TONES: Record<string, string> = {
  // appointments
  PENDING_PAYMENT: "bg-sun-soft text-yellow-800",
  PENDING: "bg-sun-soft text-yellow-800",
  CONFIRMED: "bg-afya-50 text-afya-700",
  CHECKED_IN: "bg-afya-100 text-afya-800",
  IN_PROGRESS: "bg-afya-100 text-afya-800",
  COMPLETED: "bg-mint text-afya-900",
  CANCELLED: "bg-gray-100 text-gray-500",
  NO_SHOW: "bg-alert-soft text-alert",
  // payments
  SUCCESS: "bg-afya-50 text-afya-700",
  FAILED: "bg-alert-soft text-alert",
  REFUNDED: "bg-gray-100 text-gray-600",
  // verification
  UNDER_REVIEW: "bg-sun-soft text-yellow-800",
  VERIFIED: "bg-afya-50 text-afya-700",
  REJECTED: "bg-alert-soft text-alert",
  SUSPENDED: "bg-alert-soft text-alert",
  EXPIRED: "bg-gray-100 text-gray-500",
  // complaints
  SUBMITTED: "bg-sun-soft text-yellow-800",
  INVESTIGATING: "bg-sun-soft text-yellow-800",
  RESOLVED: "bg-afya-50 text-afya-700",
  CLOSED: "bg-gray-100 text-gray-500",
  ACTIVE: "bg-afya-50 text-afya-700",
  LOCKED: "bg-alert-soft text-alert",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = STATUS_TONES[status] ?? "bg-gray-100 text-gray-600";
  return <span className={`badge ${tone}`}>{label ?? status.replaceAll("_", " ").toLowerCase()}</span>;
}

export function StarRating({ value, count }: { value: number; count?: number }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1 text-sm" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="text-sun tracking-tight" aria-hidden="true">
        {"★".repeat(full)}
        <span className="text-mint-deep">{"★".repeat(5 - full)}</span>
      </span>
      <span className="font-semibold">{value > 0 ? value.toFixed(1) : "New"}</span>
      {count !== undefined && count > 0 ? <span className="text-ink/50">({count})</span> : null}
    </span>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[13px] tracking-tight">{children}</span>;
}
