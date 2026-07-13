/**
 * Signature element: a kanga-stripe band — repeating triangle motif drawn from
 * East African kanga borders. Used under heroes, section heads and the
 * verified-provider badge. Keep usage sparing: one band per view.
 */
export function KangaBand({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`block w-full ${className}`}
      height="10"
      preserveAspectRatio="none"
      viewBox="0 0 400 10"
    >
      <defs>
        <pattern id="kanga" width="20" height="10" patternUnits="userSpaceOnUse">
          <rect width="20" height="10" fill="#0C7B63" />
          <path d="M0 10 L5 2 L10 10 Z" fill="#F3B02C" />
          <path d="M10 10 L15 2 L20 10 Z" fill="#E3F2EC" />
        </pattern>
      </defs>
      <rect width="400" height="10" fill="url(#kanga)" />
    </svg>
  );
}

/** Small inline verified badge with the kanga chevron. */
export function VerifiedBadge({ label = "Verified" }: { label?: string }) {
  return (
    <span className="badge bg-afya-50 text-afya-700 border border-afya-200">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 0 L7.6 1.7 L9.9 1.3 L10.4 3.6 L12 5 L10.7 7 L11.2 9.3 L8.9 9.8 L7.7 12 L6 11 L4.3 12 L3.1 9.8 L0.8 9.3 L1.3 7 L0 5 L1.6 3.6 L2.1 1.3 L4.4 1.7 Z" fill="#0C7B63" />
        <path d="M3.5 6 L5.2 7.7 L8.5 4.4" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </span>
  );
}
