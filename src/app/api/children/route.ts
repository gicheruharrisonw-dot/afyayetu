import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const children = await db.child.findMany({ where: { parentId: session.userId }, orderBy: { dateOfBirth: "desc" } });
    return NextResponse.json({ children });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const b = await req.json();
    if (!b.fullName || !b.dateOfBirth) return NextResponse.json({ error: "Name and date of birth are required" }, { status: 400 });
    const c = await db.child.create({
      data: {
        parentId: session.userId, fullName: String(b.fullName).slice(0, 120),
        dateOfBirth: b.dateOfBirth, gender: b.gender || null,
        birthCertNo: b.birthCertNo || null, bloodGroup: b.bloodGroup || null,
        allergies: b.allergies || null,
      },
    });
    await audit(session.userId, "CHILD_REGISTERED", "Child", c.id);
    return NextResponse.json({ ok: true, id: c.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { id } = await req.json();
    const c = await db.child.findUnique({ where: { id } });
    if (!c || c.parentId !== session.userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.child.delete({ where: { id } });
    await audit(session.userId, "CHILD_REMOVED", "Child", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
