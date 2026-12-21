import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { LETTERS, peopleByLetter } from "@/lib/data";

export const metadata: Metadata = { title: "Name Search Directory: Find People by Name A–Z" };

export default function Directory() {
  return (
    <>
      <PageIntro eyebrow="Directory" title="People search directory">
        Browse everyone by last name. Pick a letter, then a name, then the person you&apos;re looking for.
      </PageIntro>
      <div className="dl-page">
        <div className="dl-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {LETTERS.map((l) => {
            const n = peopleByLetter(l).length;
            return (
              <Link key={l} href={`/people-search/${l}`} className="dl-person" style={{ border: "1px solid var(--line)", borderRadius: 12, background: "#fff" }}>
                <span className="nm" style={{ fontSize: 24 }}>{l.toUpperCase()}</span>
                <span className="go" style={{ color: "rgba(27,35,31,0.5)", fontWeight: 500, fontFamily: "var(--font-plex-mono)", fontSize: 12 }}>({n.toLocaleString()})</span>
              </Link>
            );
          })}
        </div>
        <section className="dl-sec">
          <div className="dl-sec-head"><h2 style={{ fontSize: 20 }}>Find anyone</h2></div>
          <nav className="dl-letters" aria-label="Letters">
            {LETTERS.map((l) => <Link key={l} href={`/people-search/${l}`}>{l.toUpperCase()}</Link>)}
          </nav>
        </section>
      </div>
    </>
  );
}
