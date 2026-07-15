import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

const TYPES = ["AMBULANCE", "PATIENT_TRANSPORT", "HOME_NURSING", "CHILDCARE", "AGED_CARE", "PHARMACY_DELIVERY", "LAB_TEST", "RADIOLOGY", "DNA_TEST",
  "HOME_CARE", "PERSONAL_CARE", "COMMUNITY_CARE", "EMERGENCY_CARE", "REHAB_CARE", "SPECIALIST_CARE", "DIAGNOSTIC_CARE", "CARE_PACKAGE"];

export async function GET() {
  try {
    const session = await requireSession();
    const isAdmin = ["ADMIN", "SUPER_ADMIN"].includes(session.role);
    const requests = await db.serviceRequest.findMany({
      where: isAdmin ? {}
        : session.role === "FACILITY" ? { facilityId: session.userId }
        : { patientId: session.userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ requests });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const b = await req.json();
    if (!TYPES.includes(b.type)) return NextResponse.json({ error: "Unknown service type" }, { status: 400 });
    if (!b.details || !b.phone) return NextResponse.json({ error: "Details and phone are required" }, { status: 400 });
    if (b.facilityId) {
      const fac = await db.facilityProfile.findFirst({
        where: { userId: b.facilityId, verification: "VERIFIED" },
      });
      if (!fac) return NextResponse.json({ error: "Selected provider is not available" }, { status: 400 });
    }
    const r = await db.serviceRequest.create({
      data: {
        patientId: session.userId, type: b.type, facilityId: b.facilityId || null, prescriptionKey: b.prescriptionKey || null, careType: b.careType || null,
        details: (b.forMember ? `For ${String(b.forMember).slice(0, 100)}: ` : "") + String(b.details).slice(0, 900), phone: String(b.phone).slice(0, 20),
        county: b.county || null, pickup: b.pickup || null, dropoff: b.dropoff || null,
        date: b.date || null, time: b.time || null,
      },
    });
    await audit(session.userId, "SERVICE_REQUESTED", "ServiceRequest", r.id, b.type);
    return NextResponse.json({ ok: true, id: r.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// Facility (or admin) updates request status: DISPATCHED → IN_PROGRESS → COMPLETED, or CANCELLED.
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["FACILITY", "ADMIN", "SUPER_ADMIN"]);
    const { id, status } = await req.json();
    if (!["DISPATCHED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const r = await db.serviceRequest.findUnique({ where: { id } });
    if (!r) return NextResponse.json({ error: "Request not found" }, { status: 404 });
    if (session.role === "FACILITY" && r.facilityId !== session.userId) {
      return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    }
    await db.serviceRequest.update({ where: { id }, data: { status } });
    await audit(session.userId, "SERVICE_REQUEST_STATUS", "ServiceRequest", id, status);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
