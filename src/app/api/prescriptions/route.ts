import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession();
    const isProvider = session.role === "PRACTITIONER" || session.role === "FACILITY";
    const prescriptions = await db.prescription.findMany({
      where: isProvider ? { prescriberId: session.userId } : { patientId: session.userId },
      include: {
        items: true,
        prescriber: { select: { fullName: true } },
        patient: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ prescriptions });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PRACTITIONER"]);
    const { appointmentId, diagnosis, items } = await req.json();
    if (!appointmentId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Appointment and at least one medication are required" }, { status: 400 });
    }
    const appt = await db.appointment.findUnique({ where: { id: appointmentId } });
    if (!appt || appt.providerId !== session.userId) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    const rx = await db.prescription.create({
      data: {
        appointmentId,
        prescriberId: session.userId,
        patientId: appt.patientId,
        diagnosis: diagnosis || null,
        status: "ISSUED",
        items: {
          create: items.map((i: any) => ({
            medication: String(i.medication || "").slice(0, 200),
            dosage: String(i.dosage || "").slice(0, 100),
            frequency: String(i.frequency || "").slice(0, 100),
            durationDays: Number(i.durationDays) || 5,
            instructions: i.instructions ? String(i.instructions).slice(0, 300) : null,
          })),
        },
      },
    });
    if (diagnosis) {
      await db.medicalRecord.create({
        data: {
          patientId: appt.patientId,
          authorId: session.userId,
          type: "CONSULTATION",
          title: `Consultation — ${appt.date}`,
          notes: `Diagnosis: ${diagnosis}. Prescription issued (${items.length} item${items.length > 1 ? "s" : ""}).`,
        },
      });
    }
    await audit(session.userId, "PRESCRIPTION_ISSUED", "Prescription", rx.id, `patient=${appt.patientId}`);
    return NextResponse.json({ ok: true, prescriptionId: rx.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "Failed to issue prescription" }, { status: 500 });
  }
}
