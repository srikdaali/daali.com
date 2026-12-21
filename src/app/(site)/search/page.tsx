import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SearchForm } from "@/components/SearchForm";
import { PersonCard } from "@/components/PersonCard";
import { searchPeople } from "@/lib/data";

export const metadata: Metadata = { title: "Search results" };

type SP = Promise<{ firstName?: string; lastName?: string; location?: string }>;

export default function SearchPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const results = searchPeople(q);
  const label = [q.firstName, q.lastName].filter(Boolean).join(" ") || "everyone";
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-5 py-8">
          <SearchForm defaults={q} />
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[1fr_300px]">
        <div>
          <h1 className="font-display text-3xl">
            {results.length} {results.length === 1 ? "match" : "matches"} for <span className="text-iris">{label}</span>
            {q.location ? <> in {q.location}</> : null}
          </h1>
          <p className="mt-1 text-sm text-muted">Sorted by best match. Use age, past cities and relatives to find the right person.</p>
          <div className="mt-6 space-y-4">
            {results.slice(0, 25).map((p) => (
              <PersonCard key={p.slug} p={p} />
            ))}
            {results.length === 0 && (
              <div className="card p-8 text-center">
                <p className="font-display text-2xl">No one matched that search.</p>
                <p className="mt-2 text-muted">Try just the last name, a state instead of a city, or browse the directory.</p>
                <Link href="/people-search" className="btn-ghost mt-5">Browse A–Z</Link>
              </div>
            )}
          </div>
        </div>
        <aside className="space-y-4">
          <div className="card bg-marigold-soft p-6">
            <h2 className="font-display text-xl">Unlock full profiles</h2>
            <p className="mt-2 text-sm text-ink/75">Members see full address history, every phone number and the public records summary.</p>
            <Link href="/join" className="btn-ink mt-4 w-full">See plans</Link>
          </div>
          <div className="card p-6 text-sm text-muted">
            <h2 className="mb-2 font-bold text-ink">Search tips</h2>
            <ul className="list-disc space-y-1 pl-4">
              <li>Leave the first name blank to see everyone with that last name.</li>
              <li>Use a two-letter state code, like TX, for wider results.</li>
              <li>Maiden names often show up under relatives.</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-5 py-16" aria-busy="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="card h-24 animate-pulse bg-white/60" />
      ))}
    </div>
  );
}
