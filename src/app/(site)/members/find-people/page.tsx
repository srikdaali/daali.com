import type { Metadata } from "next";
import Link from "next/link";
import { PersonRow } from "@/components/PersonRow";
import { SearchHistory } from "@/components/members/SearchHistory";
import { people } from "@/lib/data";

export const metadata: Metadata = { title: "Find people" };

const groups = [
  { id: "family", title: "Family & friends", people: people.slice(0, 4) },
  { id: "neighbors", title: "Neighbors", people: people.slice(10, 14) },
  { id: "classmates", title: "Classmates", people: people.slice(20, 24) },
];

export default function FindPeople() {
  return (
    <>
      <div className="dl-card tint" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 className="dl-h3" style={{ margin: 0 }}>Look someone up</h2>
          <p className="dl-muted" style={{ margin: "4px 0 0", fontSize: 14 }}>Use the search bar at the top, or start from a name directory.</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/people-search" className="dl-btn ghost">People directory</Link>
          <Link href="/phone-search" className="dl-btn ink">Phone lookup</Link>
        </div>
      </div>

      {groups.map((g, i) => (
        <section key={g.id} id={g.id} className="dl-sec" style={{ scrollMarginTop: 96 }}>
          <div className="dl-sec-head"><em>{String(i + 1).padStart(2, "0")}</em><h2>{g.title}</h2></div>
          <div className="dl-people">
            {g.people.map((p) => <PersonRow key={p.slug} p={p} />)}
          </div>
        </section>
      ))}

      <section id="history" className="dl-sec" style={{ scrollMarginTop: 96 }}>
        <div className="dl-sec-head"><em>04</em><h2>Full search history</h2></div>
        <SearchHistory />
      </section>
    </>
  );
}
