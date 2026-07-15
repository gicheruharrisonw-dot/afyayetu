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
          ...(body.registrationNumber !== undefined && { registrationNumber: String(body.registrationNumber).slice(0, 60) }),
          ...(body.licenceNumber !== undefined && { licenceNumber: String(body.licenceNumber).slice(0, 60) }),
          ...(body.regulatoryBody !== undefined && { regulatoryBody: String(body.regulatoryBody).slice(0, 20) }),
          ...(body.yearsExperience !== undefined && { yearsExperience: Number(body.yearsExperience) || 0 }),
          ...(body.consultationFee !== undefined && { consultationFee: Number(body.consultationFee) || 0 }),
          ...(body.telemedicineFee !== undefined && { telemedicineFee: Number(body.telemedicineFee) || 0 }),
          ...(body.homeVisitFee !== undefined && { homeVisitFee: Number(body.homeVisitFee) || 0 }),
          ...(body.offersTelemedicine !== undefined && { offersTelemedicine: Boolean(body.offersTelemedicine) }),
          ...(body.offersHomeVisits !== undefined && { offersHomeVisits: Boolean(body.offersHomeVisits) }),
        },
      });
    }

    if (session.role === "FACILITY") {
      await db.facilityProfile.updateMany({
        where: { userId: session.userId },
        data: {
          ...(body.registrationNumber !== undefined && { registrationNumber: String(body.registrationNumber).slice(0, 60) }),
          ...(body.facilityLicence !== undefined && { facilityLicence: String(body.facilityLicence).slice(0, 60) }),
          ...(body.kraPin !== undefined && { kraPin: String(body.kraPin).slice(0, 30) }),
          ...(body.shaAccreditation !== undefined && { shaAccreditation: String(body.shaAccreditation).slice(0, 60) }),
          ...(body.address !== undefined && { address: String(body.address).slice(0, 200) }),
          ...(body.is24Hour !== undefined && { is24Hour: Boolean(body.is24Hour) }),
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
