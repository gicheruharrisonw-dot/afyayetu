import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

/**
 * Personalised practitioner recommendations for a patient.
 * Scoring (deterministic, no ML): +3 same county as patient, +2 patient
 * has seen a same-specialty provider before, +2 same-specialty as chronic
 * illness keywords, +ratingAvg. Verified providers only.
 * Public shape mirrors /api/providers so the same card can render.
 */
export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const patient = await db.user.findUnique({
      where: { id: session.userId },
      include: {
        patientProfile: true,
        appointmentsAsPatient: {
          include: {
            provider: { include: { practitionerProfile: { select: { specialty: true } } } },
          },
        },
      },
    });

    const county = patient?.patientProfile?.county;
    const chronic = (patient?.patientProfile?.chronicIllness || "").toLowerCase();
    const seenSpecialties = new Set(
      (patient?.appointmentsAsPatient || [])
        .map((a) => a.provider?.practitionerProfile?.specialty)
        .filter(Boolean) as string[]
    );

    const CHRONIC_MAP: Record<string, string> = {
      diabetes: "Internal Medicine",
      hypertension: "Cardiology",
      asthma: "Internal Medicine",
      pregnancy: "Obstetrics & Gynaecology",
      depression: "Clinical Psychology",
      anxiety: "Clinical Psychology",
    };
    const chronicSpecialty = Object.entries(CHRONIC_MAP).find(([k]) => chronic.includes(k))?.[1];

    const profiles = await db.practitionerProfile.findMany({
      where: { verification: "VERIFIED", user: { status: "ACTIVE" } },
      include: { user: { select: { id: true, fullName: true } } },
    });

    const scored = profiles.map((p) => {
      let score = p.ratingAvg;
      const reasons: string[] = [];
      if (county && p.county === county) { score += 3; reasons.push(`In ${county}`); }
      if (seenSpecialties.has(p.specialty)) { score += 2; reasons.push(`You've seen a ${p.specialty} provider before`); }
      if (chronicSpecialty && p.specialty === chronicSpecialty) { score += 2; reasons.push(`Recommended for ${chronic}`); }
      if (p.offersTelemedicine) score += 0.3;
      return {
        userId: p.user.id,
        name: p.user.fullName,
        specialty: p.specialty,
        category: p.category,
        county: p.county,
        consultationFee: p.consultationFee,
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
        offersTelemedicine: p.offersTelemedicine,
        score,
        reason: reasons[0] || "Highly rated on AfyaYetu",
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return NextResponse.json({ recommendations: scored.slice(0, 6) });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
