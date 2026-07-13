import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

// Self-service profile editing for every role.
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const b = await req.json();

    await db.user.update({
      where: { id: session.userId },
      data: {
        ...(b.fullName !== undefined && String(b.fullName).trim()
          ? { fullName: String(b.fullName).trim().slice(0, 120) } : {}),
        ...(b.phone !== undefined && { phone: String(b.phone).slice(0, 20) }),
        ...(b.photoUrl !== undefined && { photoUrl: b.photoUrl || null }),
      },
    });

    if (session.role === "PATIENT") {
      await db.patientProfile.updateMany({
        where: { userId: session.userId },
        data: {
          ...(b.dateOfBirth !== undefined && { dateOfBirth: b.dateOfBirth || null }),
          ...(b.gender !== undefined && { gender: b.gender || null }),
          ...(b.bloodGroup !== undefined && { bloodGroup: b.bloodGroup || null }),
          ...(b.county !== undefined && { county: b.county || null }),
          ...(b.subCounty !== undefined && { subCounty: String(b.subCounty || "").slice(0, 80) || null }),
          ...(b.street !== undefined && { street: String(b.street || "").slice(0, 150) || null }),
          ...(b.aboutMe !== undefined && { aboutMe: String(b.aboutMe || "").slice(0, 1000) || null }),
          ...(b.allergies !== undefined && { allergies: String(b.allergies || "").slice(0, 300) || null }),
          ...(b.chronicIllness !== undefined && { chronicIllness: String(b.chronicIllness || "").slice(0, 300) || null }),
          ...(b.shaNumber !== undefined && { shaNumber: String(b.shaNumber || "").slice(0, 60) || null }),
          ...(b.insurer !== undefined && { insurer: String(b.insurer || "").slice(0, 100) || null }),
          ...(b.careRelationship !== undefined && { careRelationship: b.careRelationship || null }),
          ...(b.careRecipientAge !== undefined && { careRecipientAge: b.careRecipientAge ? Number(b.careRecipientAge) : null }),
          ...(b.careDiagnosis !== undefined && { careDiagnosis: String(b.careDiagnosis || "").slice(0, 200) || null }),
        },
      });
    }

    await audit(session.userId, "PROFILE_SELF_EDITED", "User", session.userId);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e?.code === "P2002") return NextResponse.json({ error: "That phone number is already in use" }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Could not save profile" }, { status: 500 });
  }
}
