import type { Metadata } from "next";
import { VerifyDialog } from "@/components/VerifyDialog";
import { demoMember } from "@/lib/data";

export const metadata: Metadata = { title: "Who's searching for you" };

export default function WhoIsSearching() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-3xl">Recent interest in your name</h2>
        <p className="mt-1 text-muted">We show the area a search came from, never the person behind it.</p>
        <ol className="mt-8 space-y-4">
          {demoMember.searchedBy.map((s, i) => (
            <li key={i} className="flex items-center gap-4 rounded-2xl border border-line p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sage-soft text-xl" aria-hidden="true">📍</span>
              <div className="flex-1">
                <p className="font-semibold">{s.who}</p>
                <p className="text-sm text-muted">{s.reason}</p>
              </div>
              <span className="text-sm font-semibold text-muted">{s.when}</span>
            </li>
          ))}
        </ol>
      </section>
      <aside className="card space-y-3 bg-marigold-soft p-6">
        <h2 className="font-display text-xl">Get an alert next time</h2>
        <p className="text-sm text-ink/75">Verify your profile and we&apos;ll email you when someone searches your name.</p>
        <VerifyDialog label="Turn on alerts" defaults={demoMember} />
      </aside>
    </div>
  );
}
