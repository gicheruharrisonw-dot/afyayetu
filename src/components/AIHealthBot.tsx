"use client";
import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string; simulated?: boolean };

const SUGGESTIONS = [
  "I have a fever",
  "I've been having headaches",
  "How do I book a doctor?",
  "What is SHA?",
];

const OPEN_MSG: Message = {
  role: "assistant",
  content:
    "Karibu! I'm the AfyaYetu health assistant. I can help with symptom guidance, general health questions and finding the right kind of clinician on AfyaYetu.\n\nI don't diagnose — always confirm with a verified practitioner. What's going on today?",
};

// Render **bold** and preserve line breaks (avoids pulling in a markdown lib).
function formatBody(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <span key={i}>{p}</span>));
}

export default function AIHealthBot() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([OPEN_MSG]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"LIVE" | "SIMULATION">("SIMULATION");
  const bottomRef = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!open || hydrated) return;
    setHydrated(true);
    fetch("/api/ai-chat").then((r) => r.json()).then((data) => {
      setMode(data.mode || "SIMULATION");
      const latest = data.sessions?.[0];
      if (latest && latest.messages?.length) {
        setSessionId(latest.id);
        setMessages(
          latest.messages
            .filter((m: any) => m.role !== "system")
            .map((m: any) => ({ role: m.role, content: m.content, simulated: m.simulated }))
        );
      }
    }).catch(() => {});
  }, [open, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI chat failed");
      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.assistant.content, simulated: data.assistant.simulated },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Sorry — I couldn't reach the AI service just now. ${e.message}` },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open AI health assistant"
          className="fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gold)] text-2xl shadow-lg transition hover:scale-105 md:bottom-6 md:right-6"
        >
          <span aria-hidden="true">💬</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[560px] max-h-[calc(100vh-8rem)] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-2xl md:bottom-6 md:right-6 md:max-h-[calc(100vh-4rem)]">
          <div className="kanga-strip" aria-hidden="true" />
          <div className="flex items-center justify-between bg-[var(--pine-deep)] px-4 py-3 text-white">
            <div>
              <p className="font-display text-base font-bold">AfyaYetu Health Assistant</p>
              <p className="text-xs text-emerald-200">Karibu — how can I help?</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-1 text-lg text-emerald-100 hover:bg-white/10"
              aria-label="Close AI health assistant"
            >
              ✕
            </button>
          </div>

          {mode === "SIMULATION" && (
            <div className="border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-800">
              🧪 Simulation mode — set OPENAI_API_KEY for live AI responses
            </div>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--msafi)] p-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] whitespace-pre-line rounded-2xl bg-[var(--pine)] px-3 py-2 text-sm text-white"
                      : "max-w-[85%] whitespace-pre-line rounded-2xl bg-white px-3 py-2 text-sm text-emerald-950/80 shadow-sm ring-1 ring-emerald-900/5"
                  }
                >
                  {formatBody(m.content)}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl bg-white px-3 py-2 text-sm text-emerald-950/60 shadow-sm ring-1 ring-emerald-900/5">
                  <span className="inline-flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:120ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:240ms]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-emerald-900/5 bg-white px-3 py-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-emerald-900/15 bg-[var(--sage)] px-3 py-1 text-xs font-semibold text-[var(--pine-deep)] hover:bg-[var(--gold)]/30"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex gap-2 border-t border-emerald-900/10 bg-white p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-full border border-emerald-900/15 px-4 py-2 text-sm outline-none focus:border-[var(--pine)]"
              placeholder="Type your question…"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-full bg-[var(--pine)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>

          <p className="border-t border-emerald-900/5 bg-white px-3 py-1.5 text-[10px] text-emerald-950/50">
            Guidance only — not a diagnosis. In an emergency call <strong>999</strong> or{" "}
            <strong>112</strong>.
          </p>
        </div>
      )}
    </>
  );
}
