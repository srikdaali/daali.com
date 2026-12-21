"use client";

import Link from "next/link";
import { demoMember, formatDate } from "@/lib/data";
import { timeAgo, useSession } from "@/lib/session";

type Row = { first: string; last: string; location: string; when: string };

export function SearchHistory({ limit }: { limit?: number }) {
  const s = useSession();
  const mine: Row[] = s.recent.map((r) => ({ first: r.first, last: r.last, location: r.location, when: timeAgo(r.at) }));
  const demo: Row[] = demoMember.searchHistory.map((h) => ({
    first: h.firstName,
    last: h.lastName,
    location: h.location,
    when: formatDate(h.date, { month: "short", day: "numeric" }),
  }));
  const rows = [...mine, ...demo].slice(0, limit);
  return (
    <ul className="dl-rows">
      {rows.map((r, i) => {
        const q = new URLSearchParams({ firstName: r.first, lastName: r.last, ...(r.location ? { location: r.location } : {}) });
        return (
          <li key={i}>
            <span>
              <Link href={`/search?${q}`}>{r.first} {r.last}</Link>
              {r.location && <span className="dl-muted"> · {r.location}</span>}
            </span>
            <span className="m">{r.when}</span>
          </li>
        );
      })}
    </ul>
  );
}
