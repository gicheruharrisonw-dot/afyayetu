"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      className="w-full text-left rounded-lg px-3 py-2 text-sm text-surface/70 hover:bg-surface/10 md:text-surface/70 max-md:text-ink max-md:hover:bg-mint"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      ⎋ Log out
    </button>
  );
}
