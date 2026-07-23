import Link from "next/link";

// Super Admin control centre — the full capability map. "live" items link to
// working pages; "soon" items are on the roadmap and clearly labelled.
type Item = { label: string; href?: string };
type Group = { title: string; icon: string; items: Item[] };

const GROUPS: Group[] = [
  { title: "User & Access", icon: "👥", items: [
    { label: "Manage users (suspend / activate)", href: "/admin/users" },
    { label: "Verification centre (providers)", href: "/admin/verification" },
    { label: "Audit user activity", href: "/superadmin/audit" },
    { label: "Roles & permissions" }, { label: "Reset passwords" }, { label: "Multi-factor auth (MFA)" },
  ]},
  { title: "Organisations & Providers", icon: "🏥", items: [
    { label: "Approve / reject facilities", href: "/admin/verification" },
    { label: "Verify practitioners", href: "/admin/verification" },
    { label: "Compliance & licences", href: "/admin/verification" },
    { label: "Assign providers to facilities" }, { label: "Branches & departments" },
  ]},
  { title: "Patients", icon: "🧑‍🤝‍🧑", items: [
    { label: "Manage patient accounts", href: "/admin/users" },
    { label: "Merge duplicate records" }, { label: "National Health IDs" }, { label: "Consent management" },
  ]},
  { title: "Appointments & Care", icon: "📅", items: [
    { label: "Monitor appointments", href: "/superadmin" },
    { label: "Service requests & dispatch", href: "/superadmin" },
    { label: "Reassign providers" }, { label: "Assign caregivers" }, { label: "Telehealth monitoring" },
  ]},
  { title: "Master Data", icon: "🗂️", items: [
    { label: "Specialties & counties", href: "/superadmin/master-data" },
    { label: "Diagnoses (ICD-10/11)" }, { label: "Medications" }, { label: "Lab tests & procedures" }, { label: "Vaccines & allergies" },
  ]},
  { title: "Finance & Insurance", icon: "💳", items: [
    { label: "Payments & M-Pesa", href: "/superadmin/payments" },
    { label: "Commission & fees", href: "/superadmin/settings" },
    { label: "SHA / NHIF integration" }, { label: "Private insurance & claims" }, { label: "Invoices & refunds" },
  ]},
  { title: "Analytics & Reports", icon: "📊", items: [
    { label: "Executive dashboard", href: "/superadmin" },
    { label: "Business analytics", href: "/superadmin/analytics" },
    { label: "Facility performance", href: "/superadmin/analytics" },
    { label: "Disease surveillance" }, { label: "Public-health reports" },
  ]},
  { title: "Content & Communication", icon: "📣", items: [
    { label: "Homepage banners & hero", href: "/admin/banners" },
    { label: "Support tickets", href: "/admin/tickets" },
    { label: "Health articles & campaigns" }, { label: "Broadcast / SMS / email" }, { label: "Push notifications" },
  ]},
  { title: "System & Security", icon: "🔒", items: [
    { label: "System settings", href: "/superadmin/settings" },
    { label: "Audit logs", href: "/superadmin/audit" },
    { label: "Complaints", href: "/admin/complaints" },
    { label: "Backup & disaster recovery" }, { label: "Feature flags" }, { label: "Data access logs" },
  ]},
  { title: "Integrations & Dev", icon: "🔌", items: [
    { label: "M-Pesa (Daraja)", href: "/superadmin/settings" },
    { label: "SHA / NHIF" }, { label: "SMS / WhatsApp / email providers" },
    { label: "LIS / RIS / EMR" }, { label: "API keys & webhooks" }, { label: "OAuth clients" },
  ]},
  { title: "AI & Automation", icon: "🤖", items: [
    { label: "AI health assistant (live)", href: "/patient/ehealth" },
    { label: "Symptom checker config" }, { label: "Clinical decision support" },
    { label: "Automated reminders" }, { label: "Smart scheduling" }, { label: "Predictive analytics" },
  ]},
  { title: "Global Administration", icon: "🌐", items: [
    { label: "Suspend / activate users", href: "/admin/users" },
    { label: "Impersonate users (audited)" }, { label: "Archive organisations" },
    { label: "Restore deleted records" }, { label: "System-wide feature flags" },
  ]},
];

export default function ControlCentrePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Control centre</h1>
        <p className="mt-1 max-w-2xl text-sm text-emerald-950/60">
          Every system-wide capability in one place. <span className="font-semibold text-[var(--pine)]">Green links</span> are
          live; grey items are on the roadmap for national rollout.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GROUPS.map((g) => (
          <div key={g.title} className="card p-5">
            <p className="font-display text-lg font-semibold text-[var(--pine-deep)]">{g.icon} {g.title}</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {g.items.map((it) => (
                <li key={it.label}>
                  {it.href ? (
                    <Link href={it.href} className="flex items-center gap-2 font-medium text-[var(--pine)] hover:underline">
                      <span className="text-emerald-500">●</span> {it.label}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-2 text-emerald-950/45">
                      <span className="text-emerald-950/20">○</span> {it.label}
                      <span className="ml-auto rounded-full bg-emerald-950/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-950/40">soon</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
