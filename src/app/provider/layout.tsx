import Shell from "@/components/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      title="Provider portal"
      nav={[
        { href: "/provider", label: "Dashboard & appointments" },
        { href: "/provider/onboarding", label: "Onboarding & compliance" },
        { href: "/provider/profile", label: "Profile & availability" },
        { href: "/provider/earnings", label: "Earnings" },
        { href: "/provider/messages", label: "Messages" },
        { href: "/provider/account", label: "My profile" },
      ]}
    >
      {children}
    </Shell>
  );
}
