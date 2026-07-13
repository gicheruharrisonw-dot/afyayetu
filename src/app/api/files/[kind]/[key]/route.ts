import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readUpload, mimeFor } from "@/lib/files";
import { audit } from "@/lib/audit";

/**
 * Serves uploaded files.
 *   public/*  world-readable (banners, profile photos)
 *   secure/*  requires a session AND an access right:
 *              - owner or uploader of the medical document
 *              - the practitioner during a booked appointment with that patient
 *              - the practitioner viewing their own compliance evidence
 *              - any admin or super admin
 *   Every secure read is written to the audit log.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { kind: string; key: string } }
) {
  const { kind, key } = params;
  if (kind !== "public" && kind !== "secure") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (kind === "secure") {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

    let allowed = ["ADMIN", "SUPER_ADMIN"].includes(session.role);

    if (!allowed) {
      const medicalDoc = await db.medicalDocument.findUnique({ where: { fileKey: key } });
      if (medicalDoc) {
        allowed =
          medicalDoc.ownerId === session.userId ||
          medicalDoc.uploaderId === session.userId ||
          (session.role === "PRACTITIONER" &&
            Boolean(await db.appointment.findFirst({
              where: {
                providerId: session.userId,
                patientId: medicalDoc.ownerId,
                status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED"] },
              },
            })));
      } else {
        const compliance = await db.complianceDocument.findFirst({ where: { fileKey: key } });
        if (compliance) allowed = compliance.practitionerId === session.userId;
        else {
          // Prescription attached to a pharmacy-delivery request: patient or assigned facility.
          const sr = await db.serviceRequest.findFirst({ where: { prescriptionKey: key } });
          if (sr) allowed = sr.patientId === session.userId || sr.facilityId === session.userId;
        }
      }
    }

    if (!allowed) return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    await audit(session.userId, "SECURE_FILE_VIEWED", "File", key);
  }

  const data = readUpload(kind, key);
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": mimeFor(key),
      "Cache-Control": kind === "public" ? "public, max-age=3600" : "private, no-store",
    },
  });
}
