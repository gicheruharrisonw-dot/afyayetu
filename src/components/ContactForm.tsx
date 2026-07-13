"use client";
import { useState } from "react";

// Contact form. Sends via /api/tickets — that endpoint requires a login,
// so unauthenticated visitors get a friendly nudge to email us directly.
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "GENERAL",
          subject: `[Contact form] ${subject}`,
          details: `${message}\n\n— from ${name} (${email})`,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        throw new Error(
          "You need to be signed in to send a message from this form. Email hello@afyayetu.co.ke directly, or sign in and try again."
        );
      }
      if (!res.ok) throw new Error(data.error || "Could not send message");
      setOk(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (ok) {
    return (
      <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
        <p className="font-semibold">Asante! Message received.</p>
        <p className="mt-1">The AfyaYetu team will be in touch within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="label" htmlFor="cf-name">Your name</label>
        <input id="cf-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="cf-email">Email</label>
        <input id="cf-email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="cf-subject">Subject</label>
        <input id="cf-subject" className="input" required value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="cf-message">Message</label>
        <textarea id="cf-message" className="input min-h-[120px]" required
          value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
