import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const [practitioners, facilities] = await Promise.all([
      db.practitionerProfile.findMany({
        include: { user: { select: { id: true, fullName: true, email: true, phone: true, createdAt: true } } },
        orderBy: { user: { createdAt: "desc" } },
      }),
      db.facilityProfile.findMany({
        include: { user: { select: { id: true, fullName: true, email: true, phone: true, createdAt: true } } },
        orderBy: { user: { createdAt: "desc" } },
      }),
    ]);
    return NextResponse.json({ practitioners, facilities });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { kind, userId, decision, note } = await req.json();
    if (!["VERIFIED", "REJECTED", "UNDER_REVIEW", "SUSPENDED"].includes(decision)) {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }
    if (kind === "FACILITY") {
      await db.facilityProfile.updateMany({
        where: { userId },
        data: { verification: decision, verificationNote: note || null },
      });
    } else {
      await db.practitionerProfile.updateMany({
        where: { userId },
        data: { verification: decision, verificationNote: note || null },
      });
    }
    await audit(session.userId, "VERIFICATION_DECISION", kind, userId, decision);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
