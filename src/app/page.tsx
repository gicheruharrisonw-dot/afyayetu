import Link from "next/link";
import { db } from "@/lib/db";
import PublicHeader, { PublicFooter } from "@/components/PublicHeader";
import ServiceFinder from "@/components/ServiceFinder";
import { MountKenyaBg } from "@/components/Illustrations";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [providerCount, countyCount, specialties, featured, banners] = await Promise.all([
    db.practitionerProfile.count({ where: { verification: "VERIFIED" } }),
    db.county.count(),
    db.specialty.findMany({ take: 8, orderBy: { name: "asc" } }),
    db.practitionerProfile.findMany({
      where: { verification: "VERIFIED" },
      include: { user: { select: { id: true, fullName: true } } },
      orderBy: { ratingAvg: "desc" },
      take: 3,
    }),
    db.banner.findMany({ where: { active: true }, orderBy: { sort: "asc" }, take: 4 }),
  ]);

  const heroSetting = await db.systemSetting.findUnique({ where: { key: "heroImageUrl" } });
  const heroImageUrl = heroSetting?.value || "";

  return (
    <main>
      <PublicHeader />

      {/* Hero — Mount Kenya (uploaded photo, or the illustration as fallback) */}
      <section className="relative overflow-hidden bg-[var(--pine-deep)] text-white">
        {heroImageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={heroImageUrl} alt="Mount Kenya" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <MountKenyaBg className="absolute inset-0 h-full w-full" />
        )}
        {/* readability overlay: darken left/bottom where the text sits */}
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--pine-deep)]/95 via-[var(--pine-deep)]/70 to-[var(--pine-deep)]/20" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--pine-deep)]/80 to-transparent" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold)]">
              Karibu AfyaYetu
            </p>
            <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
              Care you can trust, from Mombasa to Mandera.
            </h1>
            <p className="mt-4 max-w-md text-emerald-100">
              Search verified doctors, nurses, labs and home-care teams across all {countyCount} counties.
              Book in minutes and pay safely with M-Pesa.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-xl bg-[var(--gold)] px-6 py-3.5 font-bold text-emerald-950 hover:brightness-105">
                Find care now
              </Link>
              <Link href="/register?type=provider" className="rounded-xl border border-emerald-300/40 px-6 py-3.5 font-semibold text-white hover:bg-white/10">
                Join as a provider
              </Link>
            </div>
            <dl className="mt-10 flex gap-10">
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-300">Verified providers</dt>
                <dd className="font-display text-3xl font-semibold">{providerCount}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-300">Counties covered</dt>
                <dd className="font-display text-3xl font-semibold">{countyCount}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-emerald-300">Payments</dt>
                <dd className="font-display text-3xl font-semibold">M-Pesa</dd>
              </div>
            </dl>
          </div>

          {/* Featured providers preview */}
          <div className="space-y-3 self-center">
            {featured.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
                <div>
                  <p className="font-semibold">{p.user.fullName}</p>
                  <p className="text-sm text-emerald-200">
                    {p.specialty} · {p.county}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[var(--gold)]">★ {p.ratingAvg.toFixed(1)}</p>
                  <p className="text-xs text-emerald-200">KES {p.consultationFee.toLocaleString()}</p>
                </div>
              </div>
            ))}
            <p className="pt-1 text-center text-xs text-emerald-300">
              Every provider is licence-checked before they appear here.
            </p>
          </div>
        </div>
      </section>
      <div className="kanga-strip" aria-hidden="true" />

      {/* Health campaigns & promotions (admin-managed) */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pt-10">
          <div className={`grid gap-4 ${banners.length === 1 ? "" : "md:grid-cols-2"}`}>
            {banners.map((b) => {
              const inner = (
                <div className="group relative overflow-hidden rounded-2xl border border-emerald-900/10 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.imageUrl} alt={b.title} className="h-44 w-full object-cover transition group-hover:scale-[1.02]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/70 via-emerald-950/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-5 text-white">
                    <p className="font-display text-lg font-semibold">{b.title}</p>
                    {b.subtitle && <p className="text-sm text-emerald-100">{b.subtitle}</p>}
                  </div>
                </div>
              );
              return b.linkUrl
                ? <Link key={b.id} href={b.linkUrl} className="block">{inner}</Link>
                : <div key={b.id}>{inner}</div>;
            })}
          </div>
        </section>
      )}

      <ServiceFinder />

      {/* Specialties */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-semibold">What do you need today?</h2>
        <p className="mt-2 text-emerald-950/60">Browse by specialty — from everyday check-ups to specialist care.</p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {specialties.map((s) => (
            <Link
              key={s.id}
              href={`/register`}
              className="rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-sm font-semibold text-emerald-950 hover:border-[var(--pine)] hover:bg-[var(--sage)]"
            >
              {s.name}
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-3">
          {[
            {
              title: "Search & compare",
              body: "Filter by specialty, county, fees, telemedicine or home visits. See ratings and real experience before you choose.",
            },
            {
              title: "Book & pay with M-Pesa",
              body: "Pick a time that works. An STK push comes straight to your phone — your booking confirms only after payment is verified.",
            },
            {
              title: "Get care, keep records",
              body: "Meet in person, on video, or at home. Prescriptions and visit notes live safely in your AfyaYetu health record.",
            },
          ].map((step) => (
            <div key={step.title} className="card p-6">
              <h3 className="font-display text-xl font-semibold text-[var(--pine-deep)]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-emerald-950/70">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="card flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold">Built for Kenya, compliant by design</h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-950/70">
              Licence verification against KMPDC, NCK, COC, PPB and KMLTTB registers. Data handled under the
              Kenya Data Protection Act, 2019. SHA-ready billing.
            </p>
          </div>
          <Link href="/register" className="btn-primary">Get started — it&apos;s free</Link>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
