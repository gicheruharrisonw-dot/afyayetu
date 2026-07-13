import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

// Heartbeat — clients call this every ~60s from the Shell.
// Server records lastSeenAt; presence.online = lastSeenAt within 2 minutes.
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  await db.user.update({ where: { id: session.userId }, data: { lastSeenAt: new Date() } });
  return NextResponse.json({ ok: true });
}
