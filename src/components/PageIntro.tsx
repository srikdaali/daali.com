export function PageIntro({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="petal-bg relative overflow-hidden bg-ink text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:py-16">
        {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold">{eyebrow}</p>}
        <h1 className="max-w-3xl font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-white/75">{children}</div>}
      </div>
    </section>
  );
}
