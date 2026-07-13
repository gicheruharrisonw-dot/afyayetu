/* Flat SVG illustrations in the AfyaYetu (Kenya-flag) palette.
   Inline so there are no external image dependencies. */

export function TelehealthArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Telehealth consultation">
      <rect x="14" y="20" width="92" height="64" rx="8" fill="#006b3f" />
      <rect x="20" y="26" width="80" height="52" rx="4" fill="#f7fbf9" />
      <circle cx="60" cy="46" r="12" fill="#006b3f" opacity="0.15" />
      <circle cx="60" cy="43" r="6" fill="#006b3f" />
      <path d="M46 66c0-8 6-12 14-12s14 4 14 12" fill="#006b3f" opacity="0.5" />
      <rect x="50" y="88" width="20" height="6" rx="3" fill="#0b0b0b" />
      <rect x="40" y="96" width="40" height="5" rx="2.5" fill="#0b0b0b" opacity="0.6" />
      <circle cx="92" cy="30" r="9" fill="#bb0000" />
      <path d="M88 30h8M92 26v8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PharmacyArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Pharmacy delivery">
      <rect x="22" y="30" width="76" height="60" rx="8" fill="#f0b429" opacity="0.9" />
      <rect x="22" y="30" width="76" height="18" rx="8" fill="#bb0000" />
      <circle cx="60" cy="66" r="16" fill="#f7fbf9" />
      <path d="M60 56v20M50 66h20" stroke="#006b3f" strokeWidth="5" strokeLinecap="round" />
      <rect x="34" y="96" width="52" height="8" rx="4" fill="#0b0b0b" opacity="0.15" />
    </svg>
  );
}

export function LabArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Laboratory test">
      <path d="M52 24h16v22l14 34a8 8 0 01-7 11H45a8 8 0 01-7-11l14-34z" fill="#006b3f" opacity="0.15" />
      <path d="M52 24h16v22l14 34a8 8 0 01-7 11H45a8 8 0 01-7-11l14-34z" fill="none" stroke="#006b3f" strokeWidth="3" />
      <path d="M46 66h28l6 14a6 6 0 01-5 9H45a6 6 0 01-5-9z" fill="#bb0000" opacity="0.8" />
      <rect x="50" y="18" width="20" height="7" rx="3.5" fill="#0b0b0b" />
      <circle cx="55" cy="78" r="3" fill="#f7fbf9" />
      <circle cx="66" cy="84" r="2.5" fill="#f7fbf9" />
    </svg>
  );
}

export function RadiologyArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Radiology imaging">
      <rect x="24" y="20" width="72" height="80" rx="8" fill="#0b0b0b" />
      <rect x="30" y="26" width="60" height="68" rx="4" fill="#0e5748" opacity="0.4" />
      <path d="M60 34c-5 0-8 4-8 9v10c0 4-3 6-3 12 0 8 5 14 11 14s11-6 11-14c0-6-3-8-3-12V43c0-5-3-9-8-9z" fill="#f7fbf9" opacity="0.85" />
      <circle cx="60" cy="72" r="4" fill="#f0b429" />
    </svg>
  );
}

export function AmbulanceArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Ambulance">
      <rect x="16" y="44" width="60" height="34" rx="5" fill="#f7fbf9" stroke="#006b3f" strokeWidth="3" />
      <path d="M76 52h14l14 14v12H76z" fill="#f7fbf9" stroke="#006b3f" strokeWidth="3" />
      <circle cx="40" cy="84" r="9" fill="#0b0b0b" />
      <circle cx="88" cy="84" r="9" fill="#0b0b0b" />
      <circle cx="40" cy="84" r="3.5" fill="#f7fbf9" />
      <circle cx="88" cy="84" r="3.5" fill="#f7fbf9" />
      <path d="M40 54v12M34 60h12" stroke="#bb0000" strokeWidth="4" strokeLinecap="round" />
      <rect x="34" y="34" width="24" height="8" rx="3" fill="#bb0000" />
    </svg>
  );
}

export function DoctorArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Online doctor">
      <circle cx="60" cy="44" r="18" fill="#006b3f" opacity="0.15" />
      <circle cx="60" cy="42" r="10" fill="#006b3f" />
      <path d="M32 92c0-16 12-24 28-24s28 8 28 24z" fill="#006b3f" opacity="0.5" />
      <path d="M50 66c0 8 4 14 10 14s10-6 10-14" fill="none" stroke="#f7fbf9" strokeWidth="2" />
      <circle cx="86" cy="74" r="8" fill="#bb0000" />
      <circle cx="86" cy="74" r="3" fill="#f7fbf9" />
      <path d="M78 74h-6M78 68l-4-4" stroke="#bb0000" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={className} role="img" aria-label="Kenyan digital healthcare">
      <defs>
        <linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a3d33" />
          <stop offset="1" stopColor="#006b3f" />
        </linearGradient>
      </defs>
      <rect width="240" height="200" rx="16" fill="url(#heroSky)" />
      {/* phone */}
      <rect x="80" y="34" width="80" height="132" rx="12" fill="#f7fbf9" />
      <rect x="88" y="46" width="64" height="90" rx="4" fill="#dcebe4" />
      {/* provider card on screen */}
      <circle cx="106" cy="70" r="9" fill="#006b3f" />
      <rect x="120" y="64" width="26" height="5" rx="2.5" fill="#0b0b0b" opacity="0.7" />
      <rect x="120" y="73" width="18" height="4" rx="2" fill="#0b0b0b" opacity="0.4" />
      <rect x="94" y="90" width="52" height="6" rx="3" fill="#f0b429" />
      <rect x="94" y="102" width="52" height="6" rx="3" fill="#006b3f" opacity="0.3" />
      <rect x="94" y="114" width="34" height="6" rx="3" fill="#006b3f" opacity="0.3" />
      <rect x="104" y="150" width="32" height="7" rx="3.5" fill="#0b0b0b" />
      {/* floating badges */}
      <circle cx="46" cy="60" r="20" fill="#f0b429" />
      <path d="M39 60h14M46 53v14" stroke="#0b0b0b" strokeWidth="3" strokeLinecap="round" />
      <circle cx="196" cy="90" r="22" fill="#bb0000" />
      <path d="M186 90l6 7 12-14" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="176" y="140" width="44" height="30" rx="6" fill="#f7fbf9" />
      <path d="M188 155h6v-6h6v6h6v6h-6v6h-6v-6h-6z" fill="#bb0000" />
    </svg>
  );
}
