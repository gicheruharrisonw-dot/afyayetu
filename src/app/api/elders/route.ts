import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const elders = await db.elder.findMany({ where: { carerId: session.userId }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ elders });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const b = await req.json();
    if (!b.fullName) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    const el = await db.elder.create({
      data: {
        carerId: session.userId, fullName: String(b.fullName).slice(0, 120),
        dateOfBirth: b.dateOfBirth || null, conditions: b.conditions || null,
        mobility: b.mobility || null, bloodGroup: b.bloodGroup || null,
      },
    });
    await audit(session.userId, "ELDER_REGISTERED", "Elder", el.id);
    return NextResponse.json({ ok: true, id: el.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { id } = await req.json();
    const el = await db.elder.findUnique({ where: { id } });
    if (!el || el.carerId !== session.userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.elder.delete({ where: { id } });
    await audit(session.userId, "ELDER_REMOVED", "Elder", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
