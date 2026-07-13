import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const q = req.nextUrl.searchParams.get("q")?.trim();
    const role = req.nextUrl.searchParams.get("role");
    const users = await db.user.findMany({
      where: {
        ...(role && role !== "All" ? { role } : {}),
        ...(q
          ? { OR: [{ fullName: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }] }
          : {}),
      },
      select: {
        id: true, fullName: true, email: true, phone: true, role: true, status: true, createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ users });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession(["ADMIN", "SUPER_ADMIN"]);
    const { userId, action } = await req.json();
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (target.role === "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin accounts cannot be modified here" }, { status: 403 });
    }
    if (target.role === "ADMIN" && session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only the Super Admin can modify admin accounts" }, { status: 403 });
    }

    const status =
      action === "SUSPEND" ? "SUSPENDED"
      : action === "ACTIVATE" ? "ACTIVE"
      : null;
    if (!status) return NextResponse.json({ error: "Invalid action" }, { status: 400 });

    await db.user.update({ where: { id: userId }, data: { status } });
    await audit(session.userId, `USER_${action}`, "User", userId, target.email);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
