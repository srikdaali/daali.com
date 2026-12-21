import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { LETTERS, peopleByLetter } from "@/lib/data";

export const metadata: Metadata = { title: "People directory A–Z" };

export default function Directory() {
  return (
    <>
      <PageIntro eyebrow="People directory" title="Browse everyone by last name.">
        Pick a letter to see last names that start with it, then choose a person to open their profile.
      </PageIntro>
      <div className="mx-auto max-w-7xl px-5 py-12">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
          {LETTERS.map((l) => {
            const n = peopleByLetter(l).length;
            return (
              <li key={l}>
                <Link href={`/people-search/${l}`}
                  className="card group flex aspect-square flex-col items-center justify-center gap-1 transition hover:-translate-y-0.5 hover:bg-ink hover:text-white">
                  <span className="font-display text-5xl uppercase">{l}</span>
                  <span className="text-xs font-semibold text-muted group-hover:text-white/70">{n.toLocaleString()} {n === 1 ? "person" : "people"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
