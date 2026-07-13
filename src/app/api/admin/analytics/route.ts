import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

// Business intelligence for Admin + Super Admin dashboards.
// Everything is derived server-side so the client just renders.
export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);

    const [payments, appointments, patients, providers] = await Promise.all([
      db.payment.findMany({
        where: { status: "COMPLETED" },
        select: { amount: true, createdAt: true, purpose: true },
      }),
      db.appointment.findMany({
        select: { createdAt: true, status: true, patientId: true, providerId: true, fee: true },
      }),
      db.user.findMany({
        where: { role: "PATIENT" },
        select: { id: true, patientProfile: { select: { county: true } } },
      }),
      db.practitionerProfile.findMany({
        where: { verification: "VERIFIED" },
        select: { specialty: true, county: true, ratingAvg: true, userId: true },
      }),
    ]);

    // ── Revenue over the last 12 months ─────────────────────────
    const months: { key: string; label: string; revenue: number; bookings: number }[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-KE", { month: "short" });
      months.push({ key, label, revenue: 0, bookings: 0 });
    }
    for (const p of payments) {
      const k = `${p.createdAt.getFullYear()}-${String(p.createdAt.getMonth() + 1).padStart(2, "0")}`;
      const m = months.find((mo) => mo.key === k);
      if (m) m.revenue += p.amount;
    }
    for (const a of appointments) {
      const k = `${a.createdAt.getFullYear()}-${String(a.createdAt.getMonth() + 1).padStart(2, "0")}`;
      const m = months.find((mo) => mo.key === k);
      if (m) m.bookings++;
    }

    // ── Revenue by purpose (appointments vs chat unlock) ────────
    const byPurpose: Record<string, number> = {};
    for (const p of payments) byPurpose[p.purpose] = (byPurpose[p.purpose] || 0) + p.amount;

    // ── Top specialties by booking count ────────────────────────
    const providerSpecialty: Record<string, string> = {};
    for (const p of providers) providerSpecialty[p.userId] = p.specialty;
    const specialtyBookings: Record<string, number> = {};
    for (const a of appointments) {
      const s = providerSpecialty[a.providerId];
      if (s) specialtyBookings[s] = (specialtyBookings[s] || 0) + 1;
    }
    const topSpecialties = Object.entries(specialtyBookings)
      .map(([specialty, bookings]) => ({ specialty, bookings }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    // ── Patients by county (heat map) ───────────────────────────
    const countyCounts: Record<string, number> = {};
    for (const p of patients) {
      const c = p.patientProfile?.county || "Unknown";
      countyCounts[c] = (countyCounts[c] || 0) + 1;
    }
    const patientsByCounty = Object.entries(countyCounts)
      .map(([county, count]) => ({ county, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // ── Provider utilisation (bookings per verified provider) ─
    const providerBookings: Record<string, number> = {};
    for (const a of appointments) providerBookings[a.providerId] = (providerBookings[a.providerId] || 0) + 1;
    const activeProviders = Object.keys(providerBookings).length;
    const utilisation = providers.length
      ? Math.round((activeProviders / providers.length) * 100)
      : 0;

    // ── Repeat patient rate (retention proxy) ──────────────────
    const perPatient: Record<string, number> = {};
    for (const a of appointments) perPatient[a.patientId] = (perPatient[a.patientId] || 0) + 1;
    const patientsWithAppts = Object.keys(perPatient).length;
    const repeaters = Object.values(perPatient).filter((n) => n > 1).length;
    const repeatRate = patientsWithAppts ? Math.round((repeaters / patientsWithAppts) * 100) : 0;

    // ── Completion rate + no-show rate ──────────────────────────
    const total = appointments.length;
    const completed = appointments.filter((a) => a.status === "COMPLETED").length;
    const noShow = appointments.filter((a) => a.status === "NO_SHOW").length;
    const cancelled = appointments.filter((a) => ["CANCELLED", "DECLINED"].includes(a.status)).length;

    // ── Average ticket + total lifetime revenue ────────────────
    const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);
    const avgTicket = payments.length ? Math.round(totalRevenue / payments.length) : 0;

    return NextResponse.json({
      months,
      byPurpose: Object.entries(byPurpose).map(([purpose, amount]) => ({ purpose, amount })),
      topSpecialties,
      patientsByCounty,
      utilisation,
      activeProviders,
      totalProviders: providers.length,
      repeatRate,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
      noShowRate: total ? Math.round((noShow / total) * 100) : 0,
      cancelledCount: cancelled,
      totalRevenue,
      avgTicket,
      transactionCount: payments.length,
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
