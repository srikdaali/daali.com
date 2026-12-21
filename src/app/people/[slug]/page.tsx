import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Initials } from "@/components/PersonCard";
import { fullName, getPerson, people, searchPeople, stateName } from "@/lib/data";

export function generateStaticParams() {
  return people.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/people/[slug]">): Promise<Metadata> {
  const p = getPerson((await params).slug);
  return { title: p ? `${fullName(p)}, ${p.city} ${p.state}` : "Profile not found" };
}

export default async function PersonPage({ params }: PageProps<"/people/[slug]">) {
  const p = getPerson((await params).slug);
  if (!p) notFound();
  const others = searchPeople({ lastName: p.lastName }).filter((o) => o.slug !== p.slug).slice(0, 4);
  const recordRows = [
    ["Court filings", p.records.courts],
    ["Liens & judgments", p.records.liens],
    ["Bankruptcies", p.records.bankruptcies],
    ["Properties owned", p.records.properties],
  ] as const;

  return (
    <>
      <section className="petal-bg bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-center">
          <Initials p={p} size="h-20 w-20 text-3xl" />
          <div className="flex-1">
            <nav className="mb-2 text-xs text-white/60" aria-label="Breadcrumb">
              <Link href="/people-search" className="hover:text-white">People</Link> /{" "}
              <Link href={`/people-search/${p.lastName[0].toLowerCase()}`} className="hover:text-white">{p.lastName[0]}</Link> / {p.lastName}
            </nav>
            <h1 className="font-display text-4xl sm:text-5xl">{fullName(p)}</h1>
            <p className="mt-2 text-white/75">
              Age {p.age} · {p.city}, {stateName(p.state)} · {p.occupation}
            </p>
          </div>
          <Link href="/join" className="btn-primary">Get full report</Link>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Section title="Contact details">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Item label="Current address">
                {p.currentStreet}<br />{p.city}, {p.state} {p.zip}
              </Item>
              <Item label="Phone numbers">{p.phones.map((ph) => <div key={ph}>{ph}</div>)}</Item>
              <Item label="Email">{p.emails.join(", ")}</Item>
              <Item label="Education">{p.education}</Item>
            </dl>
          </Section>

          <Section title="Address history">
            <ol className="relative space-y-5 border-l-2 border-marigold/50 pl-6">
              <li>
                <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full bg-marigold" />
                <p className="font-semibold">{p.currentStreet}, {p.city}, {p.state}</p>
                <p className="text-sm text-muted">Current</p>
              </li>
              {p.pastAddresses.map((a) => (
                <li key={a.street + a.years}>
                  <span className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-marigold bg-paper" />
                  <p className="font-semibold">{a.street}, {a.city}, {a.state}</p>
                  <p className="text-sm text-muted">{a.years}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Relatives & associates">
            <div className="grid gap-6 sm:grid-cols-2">
              <Chips label="Possible relatives" names={p.relatives} />
              <Chips label="Associates" names={p.associates} />
            </div>
          </Section>

          <Section title="Public records summary">
            <ul className="grid gap-3 sm:grid-cols-2">
              {recordRows.map(([k, v]) => (
                <li key={k} className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
                  <span>{k}</span>
                  <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${v ? "bg-marigold-soft text-ink" : "bg-sage-soft text-sage"}`}>
                    {v ? `${v} found` : "None found"}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Record details are part of the member Background Report. Always confirm a record with the issuing court or agency.
            </p>
          </Section>
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="font-display text-xl">Is this you?</h2>
            <p className="mt-2 text-sm text-muted">Correct a detail or remove this listing from daali.</p>
            <Link href="/privacyrequest" className="btn-ghost mt-4 w-full text-sm">Manage this listing</Link>
          </div>
          {others.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-3 font-display text-xl">Others named {p.lastName}</h2>
              <ul className="space-y-3">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/people/${o.slug}`} className="flex items-center gap-3 hover:text-iris">
                      <Initials p={o} size="h-9 w-9 text-sm" />
                      <span>
                        <span className="block font-semibold">{fullName(o)}</span>
                        <span className="text-xs text-muted">{o.city}, {o.state} · Age {o.age}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 sm:p-8">
      <h2 className="mb-5 font-display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-paper p-4">
      <dt className="text-xs font-bold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}

function Chips({ label, names }: { label: string; names: string[] }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{label}</h3>
      <ul className="flex flex-wrap gap-2">
        {names.map((n) => {
          const [f, ...rest] = n.split(" ");
          return (
            <li key={n}>
              <Link href={`/search?firstName=${encodeURIComponent(f)}&lastName=${encodeURIComponent(rest.join(" "))}`}
                className="inline-block rounded-full border border-line bg-white px-3 py-1 text-sm font-semibold hover:border-iris hover:text-iris">
                {n}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
