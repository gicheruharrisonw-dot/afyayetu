import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["PRACTITIONER", "FACILITY"]);
    const body = await req.json();

    if (session.role === "PRACTITIONER") {
      await db.practitionerProfile.updateMany({
        where: { userId: session.userId },
        data: {
          ...(body.biography !== undefined && { biography: String(body.biography).slice(0, 2000) }),
          ...(body.languages !== undefined && { languages: String(body.languages).slice(0, 200) }),
          ...(body.consultationFee !== undefined && { consultationFee: Number(body.consultationFee) || 0 }),
          ...(body.telemedicineFee !== undefined && { telemedicineFee: Number(body.telemedicineFee) || 0 }),
          ...(body.homeVisitFee !== undefined && { homeVisitFee: Number(body.homeVisitFee) || 0 }),
          ...(body.offersTelemedicine !== undefined && { offersTelemedicine: Boolean(body.offersTelemedicine) }),
          ...(body.offersHomeVisits !== undefined && { offersHomeVisits: Boolean(body.offersHomeVisits) }),
        },
      });
    }

    if (Array.isArray(body.availability)) {
      await db.availability.deleteMany({ where: { userId: session.userId } });
      for (const slot of body.availability) {
        const day = Number(slot.dayOfWeek);
        if (day >= 0 && day <= 6 && slot.startTime && slot.endTime) {
          await db.availability.create({
            data: { userId: session.userId, dayOfWeek: day, startTime: slot.startTime, endTime: slot.endTime },
          });
        }
      }
    }

    await audit(session.userId, "PROFILE_UPDATED", "Profile", session.userId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
