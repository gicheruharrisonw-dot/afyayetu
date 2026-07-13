"use client";
import { useEffect, useRef, useState } from "react";

export default function Chat() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [unlocked, setUnlocked] = useState(true);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [locked402, setLocked402] = useState(false);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const pollRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadConversations() {
    try {
      const res = await fetch("/api/conversations");
      if (!res.ok) throw new Error("Could not load conversations");
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  async function loadMessages(id: string) {
    try {
      const res = await fetch(`/api/conversations/${id}/messages`);
      if (!res.ok) return;
      const data = await res.json();
      setUnlocked(!!data.unlocked);
      setExpiresAt(data.expiresAt || null);
      setMessages(data.messages || []);
    } catch {
      // keep polling
    }
  }

  // Poll the open conversation every 4s; clear on change/unmount.
  useEffect(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    if (!activeId) return;
    loadMessages(activeId);
    pollRef.current = setInterval(() => loadMessages(activeId), 4000);
    return () => {
      if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    };
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || !activeId) return;
    setSending(true);
    const res = await fetch(`/api/conversations/${activeId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setSending(false);
    if (res.status === 402) {
      setLocked402(true);
      setUnlocked(false);
      return;
    }
    if (res.ok) {
      setBody("");
      loadMessages(activeId);
    }
  }

  const active = conversations.find((c) => c.id === activeId);
  const showLocked = activeId && (!unlocked || locked402);

  if (loading) return <p className="text-sm text-emerald-950/60">Loading conversations…</p>;
  if (error) return <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  if (conversations.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="font-display text-xl font-semibold text-[var(--pine-deep)]">No conversations yet</p>
        <p className="mt-1 text-sm text-emerald-950/60">
          Start from a provider&apos;s profile — secure chat unlocks after M-Pesa payment.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Conversation list */}
      <div className="card overflow-hidden md:col-span-1">
        <ul className="divide-y divide-emerald-900/5">
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => { setActiveId(c.id); setLocked402(false); setMessages([]); }}
                className={`w-full px-4 py-3 text-left transition hover:bg-[var(--sage)]/40 ${
                  activeId === c.id ? "bg-[var(--sage)]/60" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-semibold">
                    <span
                      className={`presence-dot presence-${c.presence || "offline"}`}
                      aria-label={`${c.with} is ${c.presence || "offline"}`}
                      title={c.presence === "online" ? "Online now" : c.presence === "away" ? "Recently active" : c.lastSeenAt ? `Last seen ${new Date(c.lastSeenAt).toLocaleString()}` : "Offline"}
                    />
                    {c.with}
                  </p>
                  {!c.unlocked && <span aria-label="Locked" title="Locked">🔒</span>}
                </div>
                <p className="text-xs text-emerald-950/50">
                  {String(c.withRole || "").replaceAll("_", " ").toLowerCase()}
                  {c.presence === "online" ? " · online" : c.presence === "away" ? " · away" : ""}
                </p>
                {c.lastMessage && (
                  <p className="mt-1 truncate text-xs text-emerald-950/60">{c.lastMessage}</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Thread */}
      <div className="card flex min-h-[420px] flex-col md:col-span-2">
        {!activeId ? (
          <div className="flex flex-1 items-center justify-center p-8 text-sm text-emerald-950/50">
            Select a conversation to read your messages.
          </div>
        ) : (
          <>
            <div className="border-b border-emerald-900/5 px-5 py-3">
              <p className="flex items-center gap-2 font-semibold">
                {active && (
                  <span
                    className={`presence-dot presence-${active.presence || "offline"}`}
                    aria-label={`${active.with} is ${active.presence || "offline"}`}
                  />
                )}
                {active?.with}
                {active?.presence === "online" && (
                  <span className="text-xs font-normal text-emerald-700">Online</span>
                )}
              </p>
              {expiresAt && unlocked && (
                <p className="text-xs text-emerald-950/50">
                  Chat open until {new Date(expiresAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--msafi)] p-5">
              {messages.length === 0 && !showLocked && (
                <p className="text-center text-xs text-emerald-950/50">No messages yet — say hujambo.</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                      m.mine ? "bg-[var(--pine)] text-white" : "card"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.body}</p>
                    <p className={`mt-1 text-[10px] ${m.mine ? "text-emerald-100/70" : "text-emerald-950/40"}`}>
                      {m.at ? new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {showLocked && (
              <div className="mx-5 mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                This chat is locked — payment is required to start the conversation
              </div>
            )}

            <form onSubmit={send} className="flex gap-2 border-t border-emerald-900/5 p-4">
              <input
                className="input"
                placeholder={showLocked ? "Chat locked" : "Type a message…"}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={!!showLocked}
              />
              <button className="btn-primary" disabled={!!showLocked || sending || !body.trim()}>
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
