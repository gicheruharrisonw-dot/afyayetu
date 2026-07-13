import PublicHeader, { PublicFooter } from "@/components/PublicHeader";
import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Contact us — AfyaYetu" };

export default function ContactPage() {
  return (
    <main>
      <PublicHeader />

      <section className="bg-[var(--pine-deep)] text-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Get in touch</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
            Talk to the AfyaYetu team.
          </h1>
          <p className="mt-4 max-w-2xl text-emerald-100">
            We answer support tickets, verification questions and partnership enquiries within one
            business day.
          </p>
        </div>
      </section>
      <div className="kanga-strip" aria-hidden="true" />

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Reach us</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">General</dt>
                <dd><a className="text-[var(--pine)] hover:underline" href="mailto:hello@afyayetu.co.ke">hello@afyayetu.co.ke</a></dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Support</dt>
                <dd><a className="text-[var(--pine)] hover:underline" href="mailto:support@afyayetu.co.ke">support@afyayetu.co.ke</a></dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Phone / WhatsApp</dt>
                <dd>+254 700 000 000</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Office</dt>
                <dd>Delta Corner Towers, Waiyaki Way, Westlands, Nairobi</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-950/50">Hours</dt>
                <dd>Mon–Fri 08:00–18:00 EAT</dd>
              </div>
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--pine-deep)]">Send a message</h2>
            <p className="mt-1 text-sm text-emerald-950/60">
              We route messages to the right team automatically.
            </p>
            <div className="mt-4">
              <ContactForm />
            </div>
          </div>
        </div>

        <div className="card mt-6 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <p className="font-semibold">Medical emergency?</p>
          <p className="mt-1">
            Call <strong>999</strong> or <strong>112</strong> — not this form. AfyaYetu is not for emergencies.
          </p>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
