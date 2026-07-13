import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

// GET compliance evidence for a specific practitioner (admin view).
export async function GET(req: NextRequest) {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const practitionerId = req.nextUrl.searchParams.get("practitionerId");
    if (!practitionerId) return NextResponse.json({ error: "practitionerId required" }, { status: 400 });
    const documents = await db.complianceDocument.findMany({
      where: { practitionerId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ documents });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// Per-document approval / rejection.
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { documentId, decision, note } = await req.json();
    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }
    const doc = await db.complianceDocument.update({
      where: { id: documentId },
      data: { status: decision, note: note || null },
    });
    await audit(session.userId, "COMPLIANCE_DOC_DECISION", "ComplianceDocument", doc.id, decision);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
