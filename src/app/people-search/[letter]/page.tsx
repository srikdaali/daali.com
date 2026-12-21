import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/PageIntro";
import { PersonCard } from "@/components/PersonCard";
import { LETTERS, peopleByLetter, surnamesByLetter } from "@/lib/data";

export function generateStaticParams() {
  return LETTERS.map((letter) => ({ letter }));
}

export async function generateMetadata({ params }: PageProps<"/people-search/[letter]">): Promise<Metadata> {
  const { letter } = await params;
  return { title: `Last names starting with ${letter.toUpperCase()}` };
}

export default async function LetterPage({ params }: PageProps<"/people-search/[letter]">) {
  const { letter } = await params;
  if (!LETTERS.includes(letter)) notFound();
  const list = peopleByLetter(letter);
  const surnames = surnamesByLetter(letter);
  return (
    <>
      <PageIntro eyebrow="People directory" title={`Last names starting with “${letter.toUpperCase()}”`} />
      <nav className="sticky top-18 z-30 border-b border-line bg-paper/90 backdrop-blur" aria-label="Letters">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-5 py-2">
          {LETTERS.map((l) => (
            <Link key={l} href={`/people-search/${l}`} aria-current={l === letter ? "page" : undefined}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-semibold uppercase ${l === letter ? "bg-ink text-white" : "text-ink/70 hover:bg-marigold-soft"}`}>
              {l}
            </Link>
          ))}
        </div>
      </nav>
      <div className="mx-auto max-w-7xl px-5 py-10">
        {surnames.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {surnames.map(([name, n]) => (
              <Link key={name} href={`/search?lastName=${encodeURIComponent(name)}`}
                className="rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold hover:border-iris hover:text-iris">
                {name} <span className="text-muted">({n})</span>
              </Link>
            ))}
          </div>
        )}
        <div className="space-y-4">
          {list.map((p) => <PersonCard key={p.slug} p={p} />)}
          {list.length === 0 && <p className="card p-8 text-center text-muted">No sample profiles under this letter yet.</p>}
        </div>
      </div>
    </>
  );
}
