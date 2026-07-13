import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

const PROVIDER_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "DECLINED"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["IN_CONSULTATION"],
  IN_CONSULTATION: ["COMPLETED"],
};

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSession();
    const { status, rating, comment } = await req.json();

    const appt = await db.appointment.findUnique({ where: { id: params.id } });
    if (!appt) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });

    const isProvider = appt.providerId === session.userId;
    const isPatient = appt.patientId === session.userId;
    const isAdmin = session.role === "ADMIN" || session.role === "SUPER_ADMIN";
    if (!isProvider && !isPatient && !isAdmin) {
      return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    }

    // Patient leaving a review on a completed appointment
    if (rating && isPatient && appt.status === "COMPLETED") {
      await db.review.upsert({
        where: { appointmentId: appt.id },
        update: { rating, comment },
        create: {
          appointmentId: appt.id,
          reviewerId: session.userId,
          revieweeId: appt.providerId,
          rating: Math.min(5, Math.max(1, Number(rating))),
          comment: comment || null,
        },
      });
      const agg = await db.review.aggregate({
        where: { revieweeId: appt.providerId },
        _avg: { rating: true },
        _count: true,
      });
      await db.practitionerProfile.updateMany({
        where: { userId: appt.providerId },
        data: { ratingAvg: Math.round((agg._avg.rating || 0) * 10) / 10, ratingCount: agg._count },
      });
      return NextResponse.json({ ok: true });
    }

    if (!status) return NextResponse.json({ error: "No update supplied" }, { status: 400 });

    let allowed = false;
    if (isAdmin) allowed = true;
    else if (isProvider) allowed = (PROVIDER_TRANSITIONS[appt.status] || []).includes(status);
    else if (isPatient) {
      allowed = status === "CANCELLED" && ["PENDING_PAYMENT", "PENDING", "CONFIRMED"].includes(appt.status);
    }
    if (!allowed) {
      return NextResponse.json({ error: `Cannot move ${appt.status} → ${status}` }, { status: 400 });
    }

    const updated = await db.appointment.update({ where: { id: params.id }, data: { status } });
    await audit(session.userId, "APPOINTMENT_STATUS", "Appointment", appt.id, `${appt.status} → ${status}`);
    return NextResponse.json({ appointment: updated });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
