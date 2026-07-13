import Link from "next/link";
import { KangaBand } from "./KangaBand";

export function SiteFooter() {
  return (
    <footer className="mt-16">
      <KangaBand />
      <div className="bg-ink text-surface/80">
        <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-4 text-sm">
          <div>
            <p className="font-display font-bold text-surface text-lg">AfyaYetu</p>
            <p className="mt-2 text-surface/60">
              Yote kwa afya yako — verified care, honest prices, M-Pesa payments. Built for Kenya.
            </p>
          </div>
          <div>
            <p className="font-semibold text-surface mb-2">For patients</p>
            <ul className="space-y-1.5">
              <li><Link href="/search" className="hover:text-sun">Find a doctor</Link></li>
              <li><Link href="/facilities" className="hover:text-sun">Hospitals &amp; clinics</Link></li>
              <li><Link href="/emergency" className="hover:text-sun">Emergency services</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-surface mb-2">For providers</p>
            <ul className="space-y-1.5">
              <li><Link href="/register?role=practitioner" className="hover:text-sun">Join as a practitioner</Link></li>
              <li><Link href="/login" className="hover:text-sun">Provider login</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-surface mb-2">Trust &amp; safety</p>
            <ul className="space-y-1.5">
              <li>KMPDC / NCK / COC licence checks</li>
              <li>Kenya Data Protection Act, 2019</li>
              <li>End-to-end audit trails</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-surface/10">
          <p className="max-w-6xl mx-auto px-4 py-4 text-xs text-surface/50">
            © {new Date().getFullYear()} AfyaYetu. If this is a medical emergency, call 999 / 112 or use the SOS button.
          </p>
        </div>
      </div>
    </footer>
  );
}
