import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/PageIntro";
import { PersonRow } from "@/components/PersonRow";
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
      <PageIntro eyebrow="Directory" title={<>Last names starting with <em>{letter.toUpperCase()}</em></>} />
      <div className="dl-page">
        <nav className="dl-letters" aria-label="Letters" style={{ marginBottom: 32 }}>
          {LETTERS.map((l) => (
            <Link key={l} href={`/people-search/${l}`} aria-current={l === letter ? "page" : undefined}>{l.toUpperCase()}</Link>
          ))}
        </nav>
        {surnames.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
            {surnames.map(([name, n]) => (
              <Link key={name} href={`/search?lastName=${encodeURIComponent(name)}`} className="dl-chip">
                {name} <span className="dl-muted">({n})</span>
              </Link>
            ))}
          </div>
        )}
        {list.length ? (
          <div className="dl-people">{list.map((p) => <PersonRow key={p.slug} p={p} />)}</div>
        ) : (
          <p className="dl-card" style={{ textAlign: "center" }}>No sample profiles under this letter yet.</p>
        )}
      </div>
    </>
  );
}
