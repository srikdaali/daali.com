import Link from "next/link";
import { SearchForm } from "@/components/SearchForm";
import { PostCard } from "@/components/PostCard";
import { LETTERS, posts } from "@/lib/data";

const steps = [
  { n: "01", title: "Search a name", body: "Enter a first and last name. Add a city or state if you know it to narrow things down." },
  { n: "02", title: "Pick the right match", body: "Ages, past cities and relatives help you spot the person you mean." },
  { n: "03", title: "Open the full profile", body: "See contact details, address history, connections and a summary of public records." },
];

const covers = [
  { title: "Address history", body: "Current and past addresses, with the years at each.", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { title: "Phones & email", body: "Listed numbers and email addresses tied to the name.", icon: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" },
  { title: "Family & associates", body: "Relatives, household members and known associates.", icon: "M16 11a4 4 0 1 0-8 0M3 21a9 9 0 0 1 18 0" },
  { title: "Court records", body: "Local, state and federal filings, judgments and liens.", icon: "M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6z" },
  { title: "Property & finance", body: "Property ownership, foreclosures and bankruptcies.", icon: "M4 21V9l8-6 8 6v12M9 21v-6h6v6" },
  { title: "Education & work", body: "Schools and occupations, where public.", icon: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5" },
];

export default function Home() {
  return (
    <>
      <section className="petal-bg relative overflow-hidden bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-16 pb-20 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
              <span className="h-2 w-2 rounded-full bg-marigold" /> Public records, gathered with care
            </p>
            <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Find the people <em className="text-marigold not-italic">who matter</em> to you.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/75">
              Look up old friends, lost relatives and neighbors by name, city or phone number. See what&apos;s public
              about you, too.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center lg:mb-2">
            {[
              ["50", "states covered"],
              ["Weekly", "record updates"],
              ["Private", "your searches stay yours"],
            ].map(([k, v]) => (
              <div key={v} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-5">
                <dt className="font-display text-3xl text-marigold">{k}</dt>
                <dd className="mt-1 text-xs text-white/65">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="lg:col-span-2">
            <SearchForm />
            <p className="mt-3 text-xs text-white/50">
              Sample data only in this preview. Try “Patel”, “Garcia” or a city like “Austin”.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-2 max-w-xl font-display text-4xl">Three steps from a name to a full picture.</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="card p-6">
              <span className="font-display text-4xl text-marigold">{s.n}</span>
              <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Inside a profile</p>
            <h2 className="mt-2 font-display text-4xl">Everything public, in one tidy place.</h2>
            <p className="mt-4 text-muted">
              Each daali profile is assembled from public and licensed sources, and laid out so you can read it at a
              glance.
            </p>
            <Link href="/join" className="btn-ink mt-8">Become a member</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {covers.map((c) => (
              <li key={c.title} className="flex gap-4 rounded-2xl border border-line p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage-soft text-sage">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                    <path d={c.icon} />
                  </svg>
                </span>
                <div>
                  <h3 className="font-bold">{c.title}</h3>
                  <p className="text-sm text-muted">{c.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card flex flex-col justify-between gap-6 bg-marigold-soft p-8">
            <div>
              <p className="eyebrow text-ink/70">For members</p>
              <h2 className="mt-2 font-display text-3xl">See who&apos;s been searching for you</h2>
              <p className="mt-3 text-ink/75">
                Verify your profile and we&apos;ll show you when someone looks you up, along with the city they searched from.
              </p>
            </div>
            <Link href="/members/activity/wsfy" className="btn-ink self-start">Check my activity</Link>
          </div>
          <div className="card flex flex-col justify-between gap-6 p-8">
            <div>
              <p className="eyebrow">Reverse lookup</p>
              <h2 className="mt-2 font-display text-3xl">Who called me?</h2>
              <p className="mt-3 text-muted">Put a name to an unknown number in seconds.</p>
            </div>
            <form action="/phone-search" className="flex gap-2">
              <label htmlFor="home-phone" className="sr-only">Phone number</label>
              <input id="home-phone" name="phone" inputMode="tel" placeholder="(555) 555-0123" className="field" />
              <button className="btn-primary shrink-0">Look up</button>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">The daali journal</p>
            <h2 className="mt-2 font-display text-4xl">Guides for reconnecting</h2>
          </div>
          <Link href="/blog" className="hidden font-semibold text-iris hover:underline sm:block">All articles →</Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <div className="card flex flex-wrap items-center gap-x-4 gap-y-3 p-6">
          <span className="font-display text-lg">Browse by last name</span>
          <div className="flex flex-wrap gap-1">
            {LETTERS.map((l) => (
              <Link key={l} href={`/people-search/${l}`} className="grid h-9 w-9 place-items-center rounded-lg font-semibold uppercase text-ink/70 hover:bg-marigold-soft hover:text-ink">
                {l}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
