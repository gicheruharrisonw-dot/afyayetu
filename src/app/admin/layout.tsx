import Shell from "@/components/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      title="Admin console"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/analytics", label: "Business analytics" },
        { href: "/admin/verification", label: "Verification centre" },
        { href: "/admin/users", label: "Users" },
        { href: "/admin/banners", label: "Banners" },
        { href: "/admin/complaints", label: "Complaints" },
        { href: "/admin/profile", label: "My profile" },
      ]}
    >
      {children}
    </Shell>
  );
}
