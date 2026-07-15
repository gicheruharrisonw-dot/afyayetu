import Shell from "@/components/Shell";
import AIHealthBot from "@/components/AIHealthBot";
import EmergencySOS from "@/components/EmergencySOS";
import MobileQuickBar from "@/components/MobileQuickBar";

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
          { href: "/patient/request-care", label: "Request care" },
          { href: "/patient/childcare", label: "Child & maternal care" },
          { href: "/patient/agedcare", label: "Aged care" },
          { href: "/patient/family", label: "Family care" },
          { href: "/patient/messages", label: "Messages" },
          { href: "/patient/profile", label: "My profile" },
        ]}
      >
        {/* Space so the mobile quick-actions bar never covers content. */}
        <div className="pb-20 md:pb-0">{children}</div>
      </Shell>
      {/* Floating AI health assistant, patient-only. */}
      <AIHealthBot />
      {/* Emergency SOS modal (opened from dashboard / mobile bar). */}
      <EmergencySOS />
      {/* Mobile bottom quick-actions bar. */}
      <MobileQuickBar />
    </>
  );
}
