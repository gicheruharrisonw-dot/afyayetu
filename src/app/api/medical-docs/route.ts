import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

// GET medical documents.
//   Patient: their own (default).
//   Practitioner: passing ?patientId=<id> works only if they share an active appointment.
//   Admin/Super Admin: any patientId.
export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const patientId = req.nextUrl.searchParams.get("patientId");
    let ownerId = session.userId;

    if (patientId && patientId !== session.userId) {
      if (["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
        ownerId = patientId;
      } else if (session.role === "PRACTITIONER") {
        const shared = await db.appointment.findFirst({
          where: {
            providerId: session.userId,
            patientId,
            status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED"] },
          },
        });
        if (!shared) return NextResponse.json({ error: "No shared appointment with this patient" }, { status: 403 });
        ownerId = patientId;
      } else {
        return NextResponse.json({ error: "Not authorised" }, { status: 403 });
      }
    }

    const documents = await db.medicalDocument.findMany({
      where: { ownerId },
      include: { uploader: { select: { fullName: true, role: true } } },
      orderBy: { createdAt: "desc" },
    });
    await audit(session.userId, "MEDICAL_DOCS_LISTED", "MedicalDocument", ownerId);
    return NextResponse.json({ documents });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// POST — a patient uploads their own document, or a practitioner uploads
// something on behalf of their patient during a booked appointment.
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT", "PRACTITIONER"]);
    const { title, type, fileKey, fileName, mimeType, notes, patientId } = await req.json();
    if (!title || !fileKey || !fileName) {
      return NextResponse.json({ error: "Title and file are required" }, { status: 400 });
    }

    let ownerId = session.userId;
    if (session.role === "PRACTITIONER") {
      if (!patientId) return NextResponse.json({ error: "patientId required" }, { status: 400 });
      const shared = await db.appointment.findFirst({
        where: {
          providerId: session.userId,
          patientId,
          status: { in: ["CONFIRMED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED"] },
        },
      });
      if (!shared) return NextResponse.json({ error: "No confirmed appointment with this patient" }, { status: 403 });
      ownerId = patientId;
    }

    const doc = await db.medicalDocument.create({
      data: {
        ownerId,
        uploaderId: session.userId,
        title: title.slice(0, 150),
        type: type || "MEDICAL_IMAGE",
        fileKey,
        fileName,
        mimeType: mimeType || "application/octet-stream",
        notes: notes ? String(notes).slice(0, 500) : null,
      },
    });
    await audit(session.userId, "MEDICAL_DOC_ADDED", "MedicalDocument", doc.id, type);
    return NextResponse.json({ ok: true, id: doc.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { id } = await req.json();
    const doc = await db.medicalDocument.findUnique({ where: { id } });
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (doc.ownerId !== session.userId && !["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
      return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    }
    await db.medicalDocument.delete({ where: { id } });
    await audit(session.userId, "MEDICAL_DOC_DELETED", "MedicalDocument", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
