import Shell from "@/components/Shell";
import AIHealthBot from "@/components/AIHealthBot";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Shell
        title="Patient portal"
        nav={[
          { href: "/patient", label: "Dashboard" },
          { href: "/patient/search", label: "Find care" },
        { href: "/patient/ehealth", label: "eHealth" },
          { href: "/patient/appointments", label: "Appointments" },
          { href: "/patient/records", label: "Records & prescriptions" },
          { href: "/patient/services", label: "Other services" },
        { href: "/patient/childcare", label: "Child & maternal care" },
        { href: "/patient/agedcare", label: "Aged care" },
        { href: "/patient/family", label: "Family care" },
        { href: "/patient/messages", label: "Messages" },
        { href: "/patient/profile", label: "My profile" },
        ]}
      >
        {children}
      </Shell>
      {/* Floating AI health assistant, patient-only. */}
      <AIHealthBot />
    </>
  );
}
