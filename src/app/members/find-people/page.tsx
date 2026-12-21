import type { Metadata } from "next";
import Link from "next/link";
import { Panel, SearchHistory } from "@/components/MemberBits";
import { Initials } from "@/components/PersonCard";
import { SearchForm } from "@/components/SearchForm";
import { fullName, people } from "@/lib/data";

export const metadata: Metadata = { title: "Find people" };

const groups = [
  { id: "family", title: "Family & friends", people: people.slice(0, 4) },
  { id: "neighbors", title: "Neighbors", people: people.slice(10, 14) },
  { id: "classmates", title: "Classmates", people: people.slice(20, 24) },
];

export default function FindPeople() {
  return (
    <div className="space-y-8">
      <div className="rounded-[1.75rem] bg-ink p-4"><SearchForm /></div>
      <div className="grid gap-5 lg:grid-cols-3">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-28">
            <Panel title={g.title}>
              <ul className="space-y-3">
                {g.people.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/people/${p.slug}`} className="flex items-center gap-3 hover:text-iris">
                      <Initials p={p} size="h-10 w-10 text-sm" />
                      <span>
                        <span className="block font-semibold">{fullName(p)}</span>
                        <span className="text-xs text-muted">{p.city}, {p.state}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </section>
        ))}
      </div>
      <section id="history" className="scroll-mt-28">
        <Panel title="Full search history"><SearchHistory /></Panel>
      </section>
    </div>
  );
}
