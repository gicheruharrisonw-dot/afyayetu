import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

// Compliance evidence types required for each regulator.
// A practitioner needs to upload at least one KMPDC/NCK/COC/PPB/KMLTTB/KNDI
// licence (matching their regulator), plus the annual practice cert.
const REQUIRED_TYPES = ["ANNUAL_PRACTICE_CERT", "QUALIFICATION_CERT"];
const REGULATOR_TYPES = ["KMPDC_LICENCE", "NCK_LICENCE", "COC_LICENCE", "PPB_LICENCE", "KMLTTB_LICENCE", "KNDI_LICENCE"];
const OPTIONAL_TYPES = ["PROFESSIONAL_INDEMNITY", "GOOD_CONDUCT", "KRA_PIN", "SHA_ACCREDITATION"];

export async function GET() {
  try {
    const session = await requireSession(["PRACTITIONER", "FACILITY"]);
    const docs = await db.complianceDocument.findMany({
      where: { practitionerId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    // Auto-expire on read.
    const today = new Date().toISOString().slice(0, 10);
    for (const d of docs) {
      if (d.status === "APPROVED" && d.expiryDate && d.expiryDate < today) {
        await db.complianceDocument.update({ where: { id: d.id }, data: { status: "EXPIRED" } });
        d.status = "EXPIRED";
      }
    }

    // Facilities (ambulance, transport, nursing agencies…) have their own
    // evidence set; practitioners keep the regulator-licence flow.
    const isFacility = session.role === "FACILITY";
    let facilityType = "";
    if (isFacility) {
      const fp = await db.facilityProfile.findUnique({ where: { userId: session.userId }, select: { facilityType: true } });
      facilityType = fp?.facilityType || "";
    }
    const required = isFacility ? ["FACILITY_LICENCE", "BUSINESS_REGISTRATION"] : REQUIRED_TYPES;
    const regulator = isFacility ? [] : REGULATOR_TYPES;
    const optional = isFacility
      ? [
          ...(facilityType === "Childcare Centre / Daycare" ? ["CHILDCARE_LICENCE"] : []),
          ...(facilityType === "Aged Care Facility" ? ["AGED_CARE_LICENCE"] : []),
          ...(facilityType === "Pharmacy" ? ["PHARMACY_LICENCE"] : []),
          ...(facilityType === "Laboratory" ? ["LAB_LICENCE"] : []),
          "KRA_PIN", "PROFESSIONAL_INDEMNITY", "VEHICLE_INSPECTION", "NTSA_PSV_LICENCE", "SHA_ACCREDITATION",
        ]
      : OPTIONAL_TYPES;

    const approvedTypes = new Set(docs.filter((d) => d.status === "APPROVED").map((d) => d.type));
    const hasRegulatorLicence = regulator.length === 0 || regulator.some((t) => approvedTypes.has(t));
    const requiredMet = required.every((t) => approvedTypes.has(t)) && hasRegulatorLicence;
    const requiredCount = required.length + (regulator.length ? 1 : 0);
    const metCount =
      required.filter((t) => approvedTypes.has(t)).length +
      (regulator.length ? (regulator.some((t) => approvedTypes.has(t)) ? 1 : 0) : 0);

    return NextResponse.json({
      documents: docs,
      required,
      regulator,
      optional,
      missing: [
        ...required.filter((t) => !docs.some((d) => d.type === t && ["PENDING", "APPROVED"].includes(d.status))),
        ...(hasRegulatorLicence ? [] : ["REGULATOR_LICENCE"]),
      ],
      progressPct: Math.round((metCount / requiredCount) * 100),
      requiredMet,
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PRACTITIONER", "FACILITY"]);
    const { type, fileKey, fileName, expiryDate } = await req.json();
    if (!type || !fileKey || !fileName) {
      return NextResponse.json({ error: "Type and file are required" }, { status: 400 });
    }
    const doc = await db.complianceDocument.create({
      data: {
        practitionerId: session.userId,
        type,
        fileKey,
        fileName,
        expiryDate: expiryDate || null,
        status: "PENDING",
      },
    });

    // A rejected profile becomes reviewable again once new evidence is uploaded.
    await db.practitionerProfile.updateMany({
      where: { userId: session.userId, verification: "REJECTED" },
      data: { verification: "PENDING" },
    });
    await db.facilityProfile.updateMany({
      where: { userId: session.userId, verification: "REJECTED" },
      data: { verification: "PENDING" },
    });

    await audit(session.userId, "COMPLIANCE_DOC_UPLOADED", "ComplianceDocument", doc.id, type);
    return NextResponse.json({ ok: true, id: doc.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
