import Link from "next/link";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

// Professional public-facing header used on landing, about, FAQ, contact,
// login and register pages. The dusk-blue variant is used on top of dark
// hero backgrounds; the default renders with a --pine-deep bar.
export default function PublicHeader({ variant = "default" }: { variant?: "default" | "onHero" }) {
  const bar = variant === "onHero" ? "bg-transparent" : "bg-[var(--pine-deep)]";
  return (
    <>
      <header className={`${bar} text-white`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold">AfyaYetu</span>
            <span className="hidden text-xs text-emerald-200 sm:inline">Afya yako, kila siku</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-white/10 md:inline">
                {l.label}
              </Link>
            ))}
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-white/10">
              Sign in
            </Link>
            <Link href="/register" className="rounded-lg bg-[var(--gold)] px-3 py-2 text-sm font-bold text-emerald-950 hover:brightness-105 sm:px-4">
              Create account
            </Link>
          </nav>
        </div>
        {/* Mobile secondary nav */}
        <nav className="flex gap-4 overflow-x-auto border-t border-white/10 px-5 py-2 text-sm md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap font-semibold text-emerald-100">
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="kanga-strip" aria-hidden="true" />
    </>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-[var(--ink)] text-emerald-100">
      <div className="kanga-strip" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-4">
        <div>
          <p className="font-display text-xl font-bold text-white">AfyaYetu</p>
          <p className="mt-2 text-sm text-emerald-300">Afya yako, kila siku.</p>
          <p className="mt-4 text-xs text-emerald-300/80">
            © {new Date().getFullYear()} AfyaYetu Health. Kenya-registered digital
            healthcare platform.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Explore</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/about" className="hover:text-white">About us</Link></li>
            <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">For</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/register" className="hover:text-white">Patients</Link></li>
            <li><Link href="/register?type=provider" className="hover:text-white">Practitioners</Link></li>
            <li><Link href="/register?type=facility" className="hover:text-white">Facilities</Link></li>
            <li><Link href="/login" className="hover:text-white">Sign in</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Emergency</p>
          <p className="mt-3 text-sm">
            AfyaYetu is not for emergencies. Call <strong className="text-[var(--gold)]">999</strong> or
            <strong className="text-[var(--gold)]"> 112</strong>, or go to your nearest facility.
          </p>
          <p className="mt-4 text-xs text-emerald-300/80">
            Regulated under the Kenya Data Protection Act, 2019.
          </p>
        </div>
      </div>
    </footer>
  );
}
