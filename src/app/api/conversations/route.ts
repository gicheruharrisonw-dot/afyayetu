import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { initiateStkPush } from "@/lib/mpesa";

export async function GET() {
  try {
    const session = await requireSession();
    const conversations = await db.conversation.findMany({
      where: { OR: [{ userAId: session.userId }, { userBId: session.userId }] },
      include: {
        userA: { select: { id: true, fullName: true, role: true, lastSeenAt: true } },
        userB: { select: { id: true, fullName: true, role: true, lastSeenAt: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });
    const now = Date.now();
    const TWO_MIN = 2 * 60 * 1000;
    const FIFTEEN_MIN = 15 * 60 * 1000;
    return NextResponse.json({
      conversations: conversations.map((c) => {
        const other = c.userAId === session.userId ? c.userB : c.userA;
        const active = c.unlocked && (!c.expiresAt || c.expiresAt > new Date());
        const age = other.lastSeenAt ? now - other.lastSeenAt.getTime() : Infinity;
        const presence = age < TWO_MIN ? "online" : age < FIFTEEN_MIN ? "away" : "offline";
        return {
          id: c.id,
          with: other.fullName,
          withId: other.id,
          withRole: other.role,
          unlocked: active,
          expiresAt: c.expiresAt,
          lastMessage: c.messages[0]?.body || null,
          presence,
          lastSeenAt: other.lastSeenAt,
        };
      }),
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

/**
 * Start (or pay to unlock) a conversation with a provider.
 * Chat is payment-gated: if no active unlock exists, an M-Pesa STK Push is
 * initiated for the configured chat fee and the chat stays locked until the
 * payment is verified server-side.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { providerId, phone } = await req.json();
    if (!providerId) return NextResponse.json({ error: "providerId required" }, { status: 400 });

    const [a, b] = [session.userId, providerId].sort();
    const existing = await db.conversation.findUnique({
      where: { userAId_userBId: { userAId: a, userBId: b } },
    });
    if (existing?.unlocked && (!existing.expiresAt || existing.expiresAt > new Date())) {
      return NextResponse.json({ conversationId: existing.id, unlocked: true });
    }

    if (!phone) {
      const feeSetting = await db.systemSetting.findUnique({ where: { key: "chatUnlockFee" } });
      return NextResponse.json({
        unlocked: false,
        requiresPayment: true,
        fee: Number(feeSetting?.value || 200),
      });
    }

    const conversation =
      existing ||
      (await db.conversation.create({ data: { userAId: a, userBId: b, unlocked: false } }));

    const feeSetting = await db.systemSetting.findUnique({ where: { key: "chatUnlockFee" } });
    const fee = Number(feeSetting?.value || 200);

    const { paymentId, mode } = await initiateStkPush({
      userId: session.userId,
      phone,
      amount: fee,
      purpose: "CHAT_UNLOCK",
      description: "AfyaYetu chat",
    });

    // Record which conversation this unlock is for so the poller can flip it.
    await db.payment.update({
      where: { id: paymentId },
      data: { resultDesc: `conv:${conversation.id}` },
    });

    return NextResponse.json({ conversationId: conversation.id, paymentId, mode, unlocked: false });
  } catch (e: any) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: e.message || "Failed to start conversation" }, { status: 500 });
  }
}
