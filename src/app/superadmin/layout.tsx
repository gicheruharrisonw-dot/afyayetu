import Shell from "@/components/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      title="Super Admin"
      nav={[
        { href: "/superadmin", label: "Executive dashboard" },
        { href: "/superadmin/control-centre", label: "Control centre" },
        { href: "/superadmin/analytics", label: "Business analytics" },
        { href: "/superadmin/master-data", label: "Master data" },
        { href: "/superadmin/payments", label: "Payments" },
        { href: "/superadmin/audit", label: "Audit logs" },
        { href: "/superadmin/settings", label: "System settings" },
        { href: "/admin/verification", label: "Verification centre" },
        { href: "/admin/users", label: "User management" },
        { href: "/admin/banners", label: "Banners" },
        { href: "/superadmin/profile", label: "My profile" },
      ]}
    >
      {children}
    </Shell>
  );
}
