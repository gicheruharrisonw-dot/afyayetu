import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession();
    const isAdmin = ["ADMIN", "SUPER_ADMIN"].includes(session.role);
    const complaints = await db.complaint.findMany({
      where: isAdmin ? {} : { filerId: session.userId },
      include: {
        filer: { select: { fullName: true, role: true } },
        against: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ complaints });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const { category, subject, details, againstId } = await req.json();
    if (!subject || !details) {
      return NextResponse.json({ error: "Subject and details are required" }, { status: 400 });
    }
    const complaint = await db.complaint.create({
      data: {
        filerId: session.userId,
        againstId: againstId || null,
        category: category || "SERVICE",
        subject: subject.slice(0, 200),
        details: details.slice(0, 3000),
      },
    });
    await audit(session.userId, "COMPLAINT_FILED", "Complaint", complaint.id, category);
    return NextResponse.json({ ok: true, id: complaint.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { id, status, resolution } = await req.json();
    const complaint = await db.complaint.update({
      where: { id },
      data: { status, resolution: resolution || undefined },
    });
    await audit(session.userId, "COMPLAINT_UPDATED", "Complaint", id, status);
    return NextResponse.json({ complaint });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
