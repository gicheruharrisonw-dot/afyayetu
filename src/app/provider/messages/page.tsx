"use client";
import Chat from "@/components/Chat";

export default function ProviderMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Patient messages</h1>
        <p className="mt-1 text-sm text-emerald-950/60">
          Chats unlock when a patient pays the consultation or chat fee.
        </p>
      </div>
      <Chat />
    </div>
  );
}
