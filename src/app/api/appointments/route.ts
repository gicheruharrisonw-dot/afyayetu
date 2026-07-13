import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { initiateStkPush } from "@/lib/mpesa";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession();
    const isProvider = session.role === "PRACTITIONER" || session.role === "FACILITY";
    const appointments = await db.appointment.findMany({
      where: isProvider ? { providerId: session.userId } : { patientId: session.userId },
      include: {
        patient: { select: { id: true, fullName: true, phone: true } },
        provider: {
          select: { id: true, fullName: true, practitionerProfile: { select: { specialty: true } } },
        },
        payments: { select: { status: true, mpesaReceipt: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ appointments });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { providerId, type, date, time, reason, phone, forMember } = await req.json();

    if (!providerId || !date || !time || !phone) {
      return NextResponse.json({ error: "Provider, date, time and M-Pesa phone are required" }, { status: 400 });
    }

    const profile = await db.practitionerProfile.findFirst({
      where: { userId: providerId, verification: "VERIFIED" },
    });
    if (!profile) return NextResponse.json({ error: "Provider not available" }, { status: 404 });

    const fee =
      type === "TELEMEDICINE" ? profile.telemedicineFee
      : type === "HOME_VISIT" ? profile.homeVisitFee
      : profile.consultationFee;

    const clash = await db.appointment.findFirst({
      where: {
        providerId, date, time,
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN", "IN_CONSULTATION"] },
      },
    });
    if (clash) {
      return NextResponse.json({ error: "That slot is already booked — pick another time" }, { status: 409 });
    }

    const appointment = await db.appointment.create({
      data: {
        patientId: session.userId,
        providerId,
        type: type || "PHYSICAL",
        reason: reason || null,
        forMember: forMember ? String(forMember).slice(0, 120) : null,
        date,
        time,
        fee,
        status: "PENDING_PAYMENT",
      },
    });

    const { paymentId, mode } = await initiateStkPush({
      userId: session.userId,
      phone,
      amount: Math.max(fee, 1),
      purpose: "APPOINTMENT",
      appointmentId: appointment.id,
      description: "AfyaYetu appt",
    });

    await audit(session.userId, "APPOINTMENT_CREATED", "Appointment", appointment.id, `provider=${providerId} fee=${fee}`);
    return NextResponse.json({ appointmentId: appointment.id, paymentId, mode });
  } catch (e: any) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: e.message || "Booking failed" }, { status: 500 });
  }
}
