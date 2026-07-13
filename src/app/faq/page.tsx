import PublicHeader, { PublicFooter } from "@/components/PublicHeader";

export const metadata = { title: "FAQ — AfyaYetu" };

type QA = { q: string; a: string };

const PATIENTS: QA[] = [
  {
    q: "How do I book an appointment?",
    a: "Search for a practitioner by specialty, county or symptom → open their profile → pick a date and time → complete M-Pesa payment via the STK Push prompt on your phone. Your booking confirms the moment payment is verified server-side.",
  },
  {
    q: "What does it cost?",
    a: "Each practitioner sets their own consultation, telemedicine and home-visit fees, all shown clearly before you book. AfyaYetu adds no booking surcharge for patients.",
  },
  {
    q: "Can I pay with SHA or private insurance?",
    a: "SHA-ready billing is on the roadmap and the platform already stores your SHA number and insurer. Today you pay by M-Pesa or (soon) card; upload your SHA card in Records & prescriptions → My documents so the clinicians treating you can reference it.",
  },
  {
    q: "Are the doctors real?",
    a: "Every practitioner is licence-verified against the appropriate Kenyan regulator — KMPDC, NCK, COC, PPB, KMLTTB or KNDI — before they appear in patient search. You can see their credentials on their profile.",
  },
  {
    q: "How do I share test results with my doctor?",
    a: "Open Records & prescriptions → My documents and upload an image or PDF (referrals, X-rays, lab reports). Any clinician you have an active booking with can see them automatically; every view is written to the audit log.",
  },
  {
    q: "Can I cancel or reschedule?",
    a: "Yes — cancel or reschedule from Appointments while the status is Pending or Confirmed. Refund policy varies by provider; the Service Agreement covers the details.",
  },
];

const PRACTITIONERS: QA[] = [
  {
    q: "How do I join AfyaYetu?",
    a: "Register as a Practitioner, then complete Onboarding & compliance — upload your regulator licence, annual practising certificate and qualification. AfyaYetu typically verifies within 24–48 hours.",
  },
  {
    q: "What does AfyaYetu charge?",
    a: "A platform commission set by the platform administrator (default 10%) is deducted from each completed appointment. There are no listing fees.",
  },
  {
    q: "How do I get paid?",
    a: "Provider settlements to M-Pesa via B2C in production; see Earnings in your provider dashboard. Fortnightly cycles by default.",
  },
  {
    q: "What documents do I need?",
    a: "Required: a regulator licence (KMPDC / NCK / COC / PPB / KMLTTB / KNDI), your annual practising certificate and your qualification certificate. Optional (but they strengthen your profile): professional indemnity, DCI good conduct, KRA PIN, SHA accreditation.",
  },
  {
    q: "Can I offer telemedicine?",
    a: "Yes. Enable Telemedicine in Profile & availability and set your telemedicine fee. Patients can then filter for you specifically.",
  },
];

const SAFETY: QA[] = [
  {
    q: "Is my data safe?",
    a: "Yes. Sessions run over TLS, sensitive data is encrypted, and every access to health records is written to an immutable audit log. Data handling aligns with the Kenya Data Protection Act, 2019.",
  },
  {
    q: "What if there's a problem?",
    a: "File a complaint from your dashboard. Every complaint is reviewed by AfyaYetu admins, tracked to resolution, and the outcome is visible to you.",
  },
  {
    q: "Is this for emergencies?",
    a: "NO. In an emergency call 999 or 112, or go to your nearest hospital immediately. AfyaYetu is not for emergencies.",
  },
];

function Group({ title, items }: { title: string; items: QA[] }) {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-12">
      <h2 className="mb-4 font-display text-2xl font-semibold text-[var(--pine-deep)]">{title}</h2>
      <div className="space-y-3">
        {items.map((qa) => (
          <details key={qa.q} className="card group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-[var(--pine-deep)]">
              <span>{qa.q}</span>
              <span className="text-[var(--pine)] transition group-open:rotate-45">＋</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-emerald-950/70">{qa.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function FaqPage() {
  return (
    <main>
      <PublicHeader />

      <section className="bg-[var(--pine-deep)] text-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Help centre</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
            Questions, answered.
          </h1>
          <p className="mt-4 max-w-2xl text-emerald-100">
            Everything from booking your first appointment to joining the network as a practitioner.
            Still stuck? Use the AI health assistant (bottom right) or head to Contact.
          </p>
        </div>
      </section>
      <div className="kanga-strip" aria-hidden="true" />

      <div className="py-12">
        <Group title="For patients" items={PATIENTS} />
        <Group title="For practitioners" items={PRACTITIONERS} />
        <Group title="Payments & safety" items={SAFETY} />
      </div>

      <PublicFooter />
    </main>
  );
}
