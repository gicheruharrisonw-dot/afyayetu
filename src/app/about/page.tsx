import Link from "next/link";
import PublicHeader, { PublicFooter } from "@/components/PublicHeader";

export const metadata = { title: "About us — AfyaYetu" };

const VALUES = [
  { t: "Trust", b: "Every practitioner is licence-verified — KMPDC, NCK, COC, PPB, KMLTTB or KNDI — before they appear in search. Nothing else." },
  { t: "Access", b: "Mobile-first, M-Pesa-native, SHA-ready. Care that fits Kenyan lives — from Mombasa to Mandera." },
  { t: "Dignity", b: "Your health record is yours. Every access is logged. Consent is explicit." },
];

const LEADERSHIP = [
  { name: "Dr Amina Odhiambo", role: "Chief Medical Officer", initials: "AO" },
  { name: "Peter Mwangi", role: "Head of Product", initials: "PM" },
  { name: "Grace Wanjiru", role: "Head of Partnerships", initials: "GW" },
];

export default function AboutPage() {
  return (
    <main>
      <PublicHeader />

      <section className="bg-[var(--pine-deep)] text-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Our story</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
            Better care, closer to home.
          </h1>
          <p className="mt-5 max-w-2xl text-emerald-100">
            AfyaYetu is a Kenyan digital healthcare marketplace connecting patients in every county to
            verified doctors, nurses, laboratories and home-care teams. We handle bookings and payments —
            you handle your health. M-Pesa, SHA-ready and audit-logged from day one.
          </p>
        </div>
      </section>
      <div className="kanga-strip" aria-hidden="true" />

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Mission</h2>
            <p className="mt-2 text-sm text-emerald-950/70">
              Make trusted healthcare accessible to every Kenyan, wherever they live.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Vision</h2>
            <p className="mt-2 text-sm text-emerald-950/70">
              The first place Kenyans turn when they need care.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Values</h2>
            <ul className="mt-2 space-y-1 text-sm text-emerald-950/70">
              {VALUES.map((v) => (
                <li key={v.t}>
                  <strong className="text-[var(--pine)]">{v.t}.</strong> {v.b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-16 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-display text-2xl font-semibold">For patients</h2>
            <ul className="mt-3 space-y-2 text-sm text-emerald-950/70">
              <li>• Search verified providers by specialty, county, telemedicine and home visits.</li>
              <li>• Book &amp; pay with M-Pesa — session confirms only after payment is verified.</li>
              <li>• Keep a lifelong health record — prescriptions, visit notes, medical images.</li>
              <li>• Upload referrals, X-rays and SHA cards; share automatically with your treating clinician.</li>
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-2xl font-semibold">For practitioners</h2>
            <ul className="mt-3 space-y-2 text-sm text-emerald-950/70">
              <li>• Guided compliance onboarding with progress tracking and expiry reminders.</li>
              <li>• Get discovered by patients across all 47 counties.</li>
              <li>• Manage appointments, issue e-prescriptions, run telemedicine sessions.</li>
              <li>• Secure earnings dashboard with commission breakdown, fortnightly settlements.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="card p-8">
          <h2 className="font-display text-2xl font-semibold">Compliant by design</h2>
          <p className="mt-2 text-sm text-emerald-950/70">
            AfyaYetu verifies every practitioner's licence against the relevant Kenyan regulator.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["KMPDC", "NCK", "COC", "PPB", "KMLTTB", "KNDI"].map((r) => (
              <span key={r} className="badge bg-emerald-100 text-emerald-800">{r}</span>
            ))}
          </div>
          <p className="mt-4 text-xs text-emerald-950/60">
            Patient data handling aligns with the Kenya Data Protection Act, 2019. Every record access is written to an
            immutable audit log.
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-2xl font-semibold">Leadership</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {LEADERSHIP.map((l) => (
              <div key={l.name} className="card flex items-center gap-4 p-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--pine)] font-display text-lg font-bold text-white">
                  {l.initials}
                </span>
                <div>
                  <p className="font-semibold text-[var(--pine-deep)]">{l.name}</p>
                  <p className="text-xs text-emerald-950/60">{l.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="card flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold">Ready to get started?</h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-950/70">
              Create your free AfyaYetu account in under a minute — as a patient, practitioner or facility.
            </p>
          </div>
          <Link href="/register" className="btn-primary">Create free account</Link>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
