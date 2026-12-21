export function Journey() {
  return (
    <svg className="journey" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M -10 90 C 120 90, 180 40, 300 50 S 470 100, 590 70 S 760 20, 880 40 S 1040 80, 1210 50" fill="none" stroke="rgba(247,242,231,0.18)" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx="300" cy="50" r="3.5" fill="#8AA68C" />
      <circle cx="590" cy="70" r="3.5" fill="#8AA68C" />
      <circle cx="880" cy="40" r="3.5" fill="#8AA68C" />
    </svg>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="dl-band slim">
      <div className="dl-band-inner">
        {eyebrow && <p className="dl-eyebrow">{eyebrow}</p>}
        <h1 className="dl-h1">{title}</h1>
        {children && <p className="dl-lede">{children}</p>}
      </div>
      <Journey />
    </section>
  );
}
