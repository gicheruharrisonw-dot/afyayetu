import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const TWO_MIN = 2 * 60 * 1000;
const FIFTEEN_MIN = 15 * 60 * 1000;

// Public presence check for a single user (used in provider profile + chat).
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const user = await db.user.findUnique({
    where: { id: params.id },
    select: { lastSeenAt: true },
  });
  if (!user) return NextResponse.json({ status: "offline" });
  if (!user.lastSeenAt) return NextResponse.json({ status: "offline" });
  const age = Date.now() - user.lastSeenAt.getTime();
  const status = age < TWO_MIN ? "online" : age < FIFTEEN_MIN ? "away" : "offline";
  return NextResponse.json({ status, lastSeenAt: user.lastSeenAt });
}
