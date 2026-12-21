type Props = {
  variant?: "hero" | "compact";
  defaults?: { firstName?: string; lastName?: string; location?: string };
};

// Plain GET form, so search works without client-side JavaScript.
export function SearchForm({ variant = "hero", defaults = {} }: Props) {
  if (variant === "compact") {
    return (
      <form action="/search" className="flex w-full items-center gap-1 rounded-full border border-line bg-white p-1 pl-4 shadow-sm">
        <label className="sr-only" htmlFor="h-first">First name</label>
        <input id="h-first" name="firstName" placeholder="First name" defaultValue={defaults.firstName}
          className="w-full min-w-0 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted" />
        <span className="h-5 w-px bg-line" />
        <label className="sr-only" htmlFor="h-last">Last name</label>
        <input id="h-last" name="lastName" placeholder="Last name" defaultValue={defaults.lastName}
          className="w-full min-w-0 bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted" />
        <span className="hidden h-5 w-px bg-line lg:block" />
        <label className="sr-only" htmlFor="h-loc">City or state</label>
        <input id="h-loc" name="location" placeholder="City or state" defaultValue={defaults.location}
          className="hidden w-full min-w-0 bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted lg:block" />
        <button type="submit" aria-label="Search" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-white hover:bg-ink-soft">
          <SearchIcon />
        </button>
      </form>
    );
  }
  return (
    <form action="/search" className="grid gap-3 rounded-[1.75rem] bg-white/95 p-3 shadow-2xl shadow-ink/30 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <Field id="firstName" label="First name" placeholder="e.g. Maya" defaultValue={defaults.firstName} />
      <Field id="lastName" label="Last name" placeholder="e.g. Patel" defaultValue={defaults.lastName} required />
      <Field id="location" label="City or state" placeholder="Anywhere in the US" defaultValue={defaults.location} />
      <button type="submit" className="btn-primary h-full min-h-14 rounded-2xl px-7 text-base">
        <SearchIcon /> Search
      </button>
    </form>
  );
}

function Field({ id, label, ...rest }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label htmlFor={id} className="flex flex-col rounded-2xl px-4 py-2 text-left transition focus-within:bg-paper">
      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{label}</span>
      <input id={id} name={id} {...rest} className="bg-transparent py-1 text-base text-ink outline-none placeholder:text-muted/70" />
    </label>
  );
}

export function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
