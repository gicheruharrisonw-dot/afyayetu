"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  HeroArt, DoctorArt, TelehealthArt, PharmacyArt, LabArt, RadiologyArt,
} from "@/components/Illustrations";

// eHealth hub — telehealth, online doctors, referrals and pharmacy delivery,
// all routing into AfyaYetu's existing verified-provider flows.
export default function EHealthPage() {
  const [onlineDocs, setOnlineDocs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/providers?telemedicine=1&sort=rating")
      .then((r) => r.json())
      .then((d) => setOnlineDocs((d.providers || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const CARDS = [
    {
      art: <TelehealthArt className="h-16 w-16" />, title: "Telehealth appointment",
      desc: "Book a scheduled video or audio consultation with a verified doctor from home.",
      href: "/patient/search?telemedicine=1", cta: "Book telehealth",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "Online doctor now",
      desc: "See which telehealth doctors are online and available for a same-day consultation.",
      href: "/patient/search?telemedicine=1&sort=rating", cta: "See online doctors",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "After-hours doctor",
      desc: "Care that fits around work and school — evening and weekend telehealth GPs.",
      href: "/patient/search?specialty=General Practice&telemedicine=1", cta: "Find after-hours care",
    },
    {
      art: <DoctorArt className="h-16 w-16" />, title: "Specialist referral",
      desc: "Search verified specialists — cardiology, dermatology, paediatrics and more.",
      href: "/patient/search", cta: "Find a specialist",
    },
    {
      art: <LabArt className="h-16 w-16" />, title: "Blood test referral",
      desc: "Order laboratory tests from a verified lab, with home sample collection where offered.",
      href: "/patient/services#LAB_TEST", cta: "Request a lab test",
    },
    {
      art: <RadiologyArt className="h-16 w-16" />, title: "Radiology / imaging",
      desc: "X-ray, ultrasound, CT and MRI referrals to accredited imaging centres near you.",
      href: "/patient/services#RADIOLOGY", cta: "Request imaging",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="card overflow-hidden">
        <div className="grid items-center gap-6 p-6 md:grid-cols-2 md:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pine)]">AfyaYetu eHealth</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--pine-deep)]">
              A doctor in your pocket, wherever you are.
            </h1>
            <p className="mt-3 text-sm text-emerald-950/70">
              Telehealth consultations, online doctors, lab and radiology referrals, and medicines
              delivered to your door — all from verified providers, paid securely with M-Pesa.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/patient/search?telemedicine=1" className="btn-primary text-sm">See online doctors</Link>
              <Link href="#pharmacy" className="btn-ghost text-sm">Order medicine</Link>
            </div>
          </div>
          <HeroArt className="mx-auto w-full max-w-[280px]" />
        </div>
      </div>

      {/* Online now strip */}
      {onlineDocs.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-semibold">Doctors offering telehealth</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {onlineDocs.map((d) => (
              <Link key={d.userId} href={`/patient/providers/${d.userId}`} className="card p-4 hover:shadow-md">
                <div className="flex items-center gap-3">
                  {d.photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={d.photoUrl} alt={d.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--pine)] text-sm font-bold text-white">
                      {d.name.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{d.name}</p>
                    <p className="truncate text-xs text-emerald-950/60">{d.specialty}</p>
                  </div>
                </div>
                <p className="mt-2 text-xs">
                  <span className="font-semibold text-[var(--gold)]">★ {Number(d.ratingAvg).toFixed(1)}</span>
                  <span className="text-emerald-950/50"> · KES {Number(d.telemedicineFee || d.consultationFee).toLocaleString()} video</span>
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Service grid */}
      <div>
        <h2 className="font-display text-xl font-semibold">eHealth services</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <div key={c.title} className="card flex flex-col p-6">
              <div className="mb-2">{c.art}</div>
              <h3 className="font-display text-lg font-semibold text-[var(--pine-deep)]">{c.title}</h3>
              <p className="mt-1 flex-1 text-sm text-emerald-950/70">{c.desc}</p>
              <Link href={c.href} className="btn-primary mt-4 text-sm">{c.cta}</Link>
            </div>
          ))}
        </div>
      </div>

      {/* Pharmacy delivery banner */}
      <div id="pharmacy" className="card overflow-hidden">
        <div className="grid items-center gap-6 bg-[var(--sage)]/40 p-6 md:grid-cols-[auto_1fr_auto] md:p-8">
          <PharmacyArt className="mx-auto h-24 w-24" />
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--pine-deep)]">Pharmacy delivery</h2>
            <p className="mt-1 text-sm text-emerald-950/70">
              Upload your prescription and get your medicines delivered — typically within a few hours
              in major towns. Choose a verified pharmacy, pay with M-Pesa, and track your order.
            </p>
            <p className="mt-2 text-xs font-semibold text-emerald-800">✓ Verified PPB-licensed pharmacies only</p>
          </div>
          <Link href="/patient/services#PHARMACY_DELIVERY" className="btn-primary whitespace-nowrap text-sm">
            Order medicine
          </Link>
        </div>
      </div>
    </div>
  );
}
