import Link from "next/link";
import { fullName, location, type Person } from "@/lib/data";

export function PersonRow({ p, note }: { p: Person; note?: string }) {
  return (
    <Link href={`/people/${p.slug}`} className="dl-person">
      <span className="dl-avatar">{p.firstName[0]}{p.lastName[0]}</span>
      <span style={{ minWidth: 0 }}>
        <span className="nm">{fullName(p)}</span>
        <span className="age">Age {p.age}</span>
        <span className="sub" style={{ display: "block" }}>
          {note ?? `${location(p)} · Related to ${p.relatives.map((r) => r.name).slice(0, 2).join(", ")}`}
        </span>
      </span>
      <span className="go">View file →</span>
    </Link>
  );
}
