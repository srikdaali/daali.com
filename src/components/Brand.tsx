import Link from "next/link";

/** The daali sprout mark. `tone="dark"` is for ink backgrounds. */
export function BrandMark({ size = 34, tone = "light", className = "brand-mark" }: { size?: number; tone?: "light" | "dark"; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21C12 21 12 14.5 12 11C12 6 15.5 3 20 3C20 8 18.5 13 12 14.5" stroke={tone === "dark" ? "#FF4FCB" : "#E01F87"} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 14.5C10 13 4 12 4 6C9 6 12 9 12 14.5Z" stroke="#8AA68C" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Brand({ tone = "light", size = 34 }: { tone?: "light" | "dark"; size?: number }) {
  return (
    <Link href="/" className="brand" aria-label="daali home">
      <BrandMark tone={tone} size={size} />
      <span className="brand-name">daali</span>
    </Link>
  );
}
