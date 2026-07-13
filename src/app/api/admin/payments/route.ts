import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const payments = await db.payment.findMany({
      include: { user: { select: { fullName: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return NextResponse.json({ payments });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
