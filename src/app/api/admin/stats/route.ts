import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalPatients, totalPractitioners, verifiedPractitioners, pendingVerification,
      totalFacilities, appointmentsToday, completedAppointments, cancelledAppointments,
      openComplaints, payments, paymentsToday, suspendedUsers,
    ] = await Promise.all([
      db.user.count({ where: { role: "PATIENT" } }),
      db.user.count({ where: { role: "PRACTITIONER" } }),
      db.practitionerProfile.count({ where: { verification: "VERIFIED" } }),
      db.practitionerProfile.count({ where: { verification: { in: ["PENDING", "UNDER_REVIEW"] } } })
        .then(async (n) => n + (await db.facilityProfile.count({ where: { verification: { in: ["PENDING", "UNDER_REVIEW"] } } }))),
      db.user.count({ where: { role: "FACILITY" } }),
      db.appointment.count({ where: { date: today } }),
      db.appointment.count({ where: { status: "COMPLETED" } }),
      db.appointment.count({ where: { status: { in: ["CANCELLED", "NO_SHOW", "DECLINED"] } } }),
      db.complaint.count({ where: { status: { notIn: ["RESOLVED", "CLOSED"] } } }),
      db.payment.aggregate({ where: { status: "COMPLETED" }, _sum: { amount: true }, _count: true }),
      db.payment.aggregate({
        where: { status: "COMPLETED", createdAt: { gte: new Date(today) } },
        _sum: { amount: true },
      }),
      db.user.count({ where: { status: "SUSPENDED" } }),
    ]);

    return NextResponse.json({
      stats: {
        totalPatients,
        totalPractitioners,
        verifiedPractitioners,
        pendingVerification,
        totalFacilities,
        appointmentsToday,
        completedAppointments,
        cancelledAppointments,
        openComplaints,
        revenueTotal: payments._sum.amount || 0,
        revenueToday: paymentsToday._sum.amount || 0,
        transactionCount: payments._count,
        suspendedUsers,
      },
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
