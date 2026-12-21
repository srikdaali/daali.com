import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {petals.map((deg, i) => (
        <ellipse
          key={deg}
          cx="20"
          cy="9.5"
          rx="5"
          ry="9"
          transform={`rotate(${deg} 20 20)`}
          fill={i % 2 ? "var(--color-iris)" : "var(--color-marigold)"}
          opacity={i % 2 ? 0.9 : 1}
        />
      ))}
      <circle cx="20" cy="20" r="6" fill="var(--color-ink)" />
      <circle cx="20" cy="20" r="2.4" fill="var(--color-marigold)" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="daali home">
      <LogoMark />
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        daali
      </span>
    </Link>
  );
}
