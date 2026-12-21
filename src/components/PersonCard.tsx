import Link from "next/link";
import { fullName, type Person } from "@/lib/data";

export function Initials({ p, size = "h-12 w-12 text-base" }: { p: Pick<Person, "firstName" | "lastName">; size?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl bg-marigold-soft font-display font-semibold text-ink ${size}`}>
      {p.firstName[0]}
      {p.lastName[0]}
    </span>
  );
}

export function PersonCard({ p }: { p: Person }) {
  return (
    <article className="card relative flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:border-iris/40 sm:flex-row sm:items-center">
      <Initials p={p} />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-xl text-ink">
          <Link href={`/people/${p.slug}`} className="after:absolute after:inset-0 hover:text-iris">
            {fullName(p)}
          </Link>
          <span className="ml-2 font-sans text-sm font-semibold text-muted">Age {p.age}</span>
        </h3>
        <p className="text-sm text-muted">
          Lives in {p.city}, {p.state} · Previously {p.pastAddresses.map((a) => a.city).slice(0, 2).join(", ")}
        </p>
        <p className="mt-1 truncate text-sm text-ink/70">
          <span className="font-semibold text-ink/80">Related to:</span> {p.relatives.slice(0, 3).join(", ")}
        </p>
      </div>
      <Link href={`/people/${p.slug}`} className="btn-ghost relative z-10 shrink-0 text-sm">
        View profile
      </Link>
    </article>
  );
}
