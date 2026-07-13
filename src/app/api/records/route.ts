import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const records = await db.medicalRecord.findMany({
      where: { patientId: session.userId },
      include: { author: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
    await audit(session.userId, "RECORDS_VIEWED", "MedicalRecord", undefined, "self");
    return NextResponse.json({ records });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
