import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, AuthError } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { aiConfigured, askOpenAI, isRedFlag, simulate } from "@/lib/aichat";

// GET — list the patient's chat sessions (most recent first).
export async function GET() {
  try {
    const session = await requireSession(["PATIENT"]);
    const sessions = await db.aiChatSession.findMany({
      where: { userId: session.userId },
      orderBy: { updatedAt: "desc" },
      include: { messages: { orderBy: { createdAt: "asc" } } },
      take: 20,
    });
    return NextResponse.json({ sessions, mode: aiConfigured() ? "LIVE" : "SIMULATION" });
  } catch (e) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

// POST { sessionId?, message } — sends a user message and returns the assistant reply.
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession(["PATIENT"]);
    const { sessionId, message } = await req.json();
    if (!message?.trim()) return NextResponse.json({ error: "Message is empty" }, { status: 400 });

    let chatSession = sessionId
      ? await db.aiChatSession.findUnique({
          where: { id: sessionId },
          include: { messages: { orderBy: { createdAt: "asc" } } },
        })
      : null;

    if (chatSession && chatSession.userId !== session.userId) {
      return NextResponse.json({ error: "Not authorised" }, { status: 403 });
    }

    if (!chatSession) {
      chatSession = await db.aiChatSession.create({
        data: {
          userId: session.userId,
          title: message.slice(0, 60),
        },
        include: { messages: true },
      });
    }

    const userMsg = await db.aiChatMessage.create({
      data: { sessionId: chatSession.id, role: "user", content: message.slice(0, 2000) },
    });

    // Full history (persisted messages) for context.
    const history = [
      ...chatSession.messages.map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: message },
    ];

    let reply: string;
    let simulated = false;

    if (aiConfigured()) {
      try {
        reply = await askOpenAI(history);
      } catch (e: any) {
        console.error(e);
        // graceful fallback if OpenAI is misconfigured / rate-limited
        reply = simulate(history);
        simulated = true;
      }
    } else {
      reply = simulate(history);
      simulated = true;
    }

    const assistantMsg = await db.aiChatMessage.create({
      data: { sessionId: chatSession.id, role: "assistant", content: reply, simulated },
    });
    await db.aiChatSession.update({ where: { id: chatSession.id }, data: { updatedAt: new Date() } });

    if (isRedFlag(message)) {
      await audit(session.userId, "AI_CHAT_RED_FLAG", "AiChatSession", chatSession.id, message.slice(0, 200));
    }

    return NextResponse.json({
      sessionId: chatSession.id,
      user: { id: userMsg.id, role: "user", content: message },
      assistant: { id: assistantMsg.id, role: "assistant", content: reply, simulated },
    });
  } catch (e: any) {
    if (e instanceof AuthError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error(e);
    return NextResponse.json({ error: "AI chat failed" }, { status: 500 });
  }
}
