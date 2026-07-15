"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openSOS } from "./EmergencySOS";

/** Fixed bottom quick-actions bar for phones (hidden on md+). */
export default function MobileQuickBar() {
  const pathname = usePathname();
  const items = [
    { href: "/patient/search", label: "Find care", icon: "🔍" },
    { href: "/patient/search", label: "Book", icon: "📅" },
    { href: "/patient/messages", label: "Messages", icon: "💬" },
    { href: "/patient/profile", label: "Profile", icon: "👤" },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex items-stretch border-t border-emerald-900/10 bg-white/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }} aria-label="Quick actions">
      <button onClick={openSOS}
        className="flex flex-1 flex-col items-center justify-center gap-0.5 bg-[var(--clay)] py-2 text-white">
        <span className="text-lg leading-none">🚑</span>
        <span className="text-[10px] font-bold">SOS</span>
      </button>
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link key={it.label} href={it.href}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2 ${
              active ? "text-[var(--pine)]" : "text-emerald-950/60"}`}>
            <span className="text-lg leading-none">{it.icon}</span>
            <span className="text-[10px] font-semibold">{it.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
