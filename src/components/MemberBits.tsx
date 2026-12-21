import Link from "next/link";
import { demoMember } from "@/lib/data";

export function Panel({ title, icon, children, className = "" }: { title: string; icon?: string; children: React.ReactNode; className?: string }) {
  return (
    <article className={`card flex flex-col p-6 ${className}`}>
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl">
        {icon && <span className="text-lg" aria-hidden="true">{icon}</span>}
        {title}
      </h2>
      {children}
    </article>
  );
}

export function SearchHistory({ limit }: { limit?: number }) {
  const items = limit ? demoMember.searchHistory.slice(0, limit) : demoMember.searchHistory;
  return (
    <ul className="divide-y divide-line">
      {items.map((s, i) => {
        const qs = new URLSearchParams({ firstName: s.firstName, lastName: s.lastName, location: s.location });
        return (
          <li key={i} className="flex items-center justify-between gap-3 py-3">
            <div>
              <Link href={`/search?${qs}`} className="font-semibold hover:text-iris">{s.firstName} {s.lastName}</Link>
              {s.location && <span className="ml-2 text-sm text-muted">{s.location}</span>}
            </div>
            <time className="text-xs text-muted" dateTime={s.date}>{new Date(s.date + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time>
          </li>
        );
      })}
    </ul>
  );
}
