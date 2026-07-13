import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";

async function loadConversation(id: string, userId: string) {
  const conv = await db.conversation.findUnique({ where: { id } });
  if (!conv) return { error: "Conversation not found", status: 404 as const };
  if (conv.userAId !== userId && conv.userBId !== userId) {
    return { error: "Not authorised", status: 403 as const };
  }
  return { conv };
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSession();
    const res = await loadConversation(params.id, session.userId);
    if ("error" in res) return NextResponse.json({ error: res.error }, { status: res.status });

    const messages = await db.message.findMany({
      where: { conversationId: params.id },
      orderBy: { createdAt: "asc" },
      include: { sender: { select: { fullName: true } } },
    });
    const active = res.conv.unlocked && (!res.conv.expiresAt || res.conv.expiresAt > new Date());
    return NextResponse.json({
      unlocked: active,
      expiresAt: res.conv.expiresAt,
      messages: messages.map((m) => ({
        id: m.id,
        body: m.body,
        mine: m.senderId === session.userId,
        sender: m.sender.fullName,
        at: m.createdAt,
      })),
    });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requireSession();
    const res = await loadConversation(params.id, session.userId);
    if ("error" in res) return NextResponse.json({ error: res.error }, { status: res.status });

    // Server-side gate: messages only flow through a paid, unexpired unlock.
    const active = res.conv.unlocked && (!res.conv.expiresAt || res.conv.expiresAt > new Date());
    if (!active) {
      return NextResponse.json(
        { error: "This chat is locked. Payment is required to start the conversation." },
        { status: 402 }
      );
    }

    const { body } = await req.json();
    if (!body?.trim()) return NextResponse.json({ error: "Empty message" }, { status: 400 });

    const message = await db.message.create({
      data: { conversationId: params.id, senderId: session.userId, body: body.trim().slice(0, 2000) },
    });
    return NextResponse.json({ ok: true, id: message.id });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
