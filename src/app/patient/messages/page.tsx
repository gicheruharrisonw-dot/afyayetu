"use client";
import Chat from "@/components/Chat";

export default function PatientMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Messages</h1>
        <p className="mt-1 text-sm text-emerald-950/60">Secure, time-limited chats with your clinicians.</p>
      </div>
      <Chat />
    </div>
  );
}
