import type { Metadata } from "next";
import Link from "next/link";
import { Panel, SearchHistory } from "@/components/MemberBits";
import { PostCard } from "@/components/PostCard";
import { VerifyDialog } from "@/components/VerifyDialog";
import { demoMember, posts } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

const checks = ["Local, state & federal court filings", "Civil & criminal records", "Judgments & liens", "Foreclosures & bankruptcies", "Sensitive legal information"];

export default function Dashboard() {
  const me = demoMember;
  return (
    <div className="space-y-10">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Panel title="My profile" icon="🪪">
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-4 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-3xl bg-marigold-soft font-display text-3xl">{me.firstName[0]}{me.lastName[0]}</span>
            <p className="text-sm text-muted">See a summary of everything public about you. Verify your details to get started.</p>
          </div>
          <VerifyDialog defaults={me} />
        </Panel>

        <Panel title="Who's searching for you" icon="👀">
          <p className="text-sm text-muted">People look each other up on daali every day. Here&apos;s recent activity on your name.</p>
          <ul className="mt-4 flex-1 space-y-2">
            {me.searchedBy.slice(0, 2).map((s) => (
              <li key={s.who + s.when} className="rounded-xl bg-paper px-4 py-3 text-sm">
                <span className="font-semibold">{s.who}</span> <span className="text-muted">· {s.when}</span>
              </li>
            ))}
          </ul>
          <Link href="/members/activity/wsfy" className="btn-ghost mt-4 w-full text-sm">See all activity</Link>
        </Panel>

        <Panel title="Background report" icon="📜">
          <p className="text-sm text-muted">Check what shows up about you in public records. We look for:</p>
          <ul className="mt-3 flex-1 space-y-1.5 text-sm">
            {checks.map((c) => <li key={c} className="flex gap-2"><span className="text-marigold">◆</span>{c}</li>)}
          </ul>
          <VerifyDialog label="Run my report" className="btn-primary mt-4 w-full text-sm" defaults={me} />
        </Panel>

        <Panel title="Search history" icon="🕘">
          <SearchHistory limit={3} />
          <Link href="/members/find-people#history" className="mt-auto pt-3 text-sm font-semibold text-iris hover:underline">View full history →</Link>
        </Panel>

        <Panel title="Connections" icon="🤝">
          <p className="text-sm text-muted">Explore what&apos;s public about the people around you.</p>
          <ul className="mt-4 flex-1 space-y-2">
            {[["family", "Family & friends"], ["neighbors", "Neighbors"], ["classmates", "Classmates"]].map(([id, label]) => (
              <li key={id}>
                <Link href={`/members/find-people#${id}`} className="flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm font-semibold hover:border-iris">
                  {label} <span className="text-iris">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Your stars this week" icon="✨" className="bg-ink text-white">
          <p className="text-sm text-white/70">Verify your birthday to get your sun sign and a fresh horoscope every Monday.</p>
          <div className="my-4 flex flex-1 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-marigold)" strokeOpacity=".5" />
              <circle cx="60" cy="60" r="34" fill="none" stroke="var(--color-iris)" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <circle key={i} cx={60 + Math.cos(a) * 50} cy={60 + Math.sin(a) * 50} r="3" fill="var(--color-marigold)" />;
              })}
              <circle cx="60" cy="60" r="8" fill="var(--color-marigold)" />
            </svg>
          </div>
          <VerifyDialog label="Add my birthday" className="btn-primary w-full text-sm" defaults={me} />
        </Panel>
      </div>

      <section>
        <h2 className="mb-5 font-display text-2xl">From the journal</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </section>
    </div>
  );
}
