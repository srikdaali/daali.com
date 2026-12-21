import Link from "next/link";
import { Journey } from "@/components/PageIntro";
import { PostCard } from "@/components/PostCard";
import { LETTERS, posts } from "@/lib/data";

const steps = [
  ["Step 01", "Search a name", "Enter a first and last name. Add a city or state to narrow it down."],
  ["Step 02", "Pick the right match", "Ages, past cities, aliases and relatives help you spot the person you mean."],
  ["Step 03", "Open the contact file", "Phones, emails, address history and relatives, laid out in one file."],
];

const covers = [
  ["Phone numbers", "Mobile and landline numbers, with carrier, status and when each was last seen."],
  ["Email addresses", "Personal and work addresses tied to the name, with verified ones marked."],
  ["Address history", "Current and past addresses with the years at each, back as far as records go."],
  ["Relatives & associates", "Family members and associates, matched through shared names and addresses."],
  ["Background", "Schools and other public background details where available."],
  ["Background reports", "Court records, judgments, liens, foreclosures and bankruptcies for members."],
];

export default function Home() {
  return (
    <>
      <section className="dl-band">
        <div className="dl-band-inner" style={{ paddingBottom: 120 }}>
          <p className="dl-eyebrow">People search · public records</p>
          <h1 className="dl-h1" style={{ fontSize: "clamp(40px, 6vw, 64px)", maxWidth: 760 }}>
            Find anyone. Anywhere. <em>Any reason.</em>
          </h1>
          <p className="dl-lede">
            Search billions of public records to find phone numbers, addresses, and contact details for anyone. Reconnect, verify, or track someone down.
          </p>
          <form action="/search" className="dl-hero-search">
            <label>
              <span>First name</span>
              <input name="firstName" placeholder="Michael" autoComplete="off" />
            </label>
            <label>
              <span>Last name</span>
              <input name="lastName" placeholder="Williams" autoComplete="off" required />
            </label>
            <label>
              <span>Location</span>
              <input name="location" placeholder="City, state" autoComplete="off" />
            </label>
            <button type="submit">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.4" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              Search
            </button>
          </form>
          <div className="dl-stats">
            <div><b>2.3B+</b><span>Records indexed</span></div>
            <div><b>40M+</b><span>Searches monthly</span></div>
            <div><b>50</b><span>States covered</span></div>
          </div>
        </div>
        <Journey />
      </section>

      <div className="dl-page">
        <section className="dl-sec">
          <div className="dl-sec-head"><em>01</em><h2>How it works</h2></div>
          <ol className="dl-steps">
            {steps.map(([n, t, b]) => (
              <li key={n}><span className="n">{n}</span><b>{t}</b><p>{b}</p></li>
            ))}
          </ol>
        </section>

        <section className="dl-sec">
          <div className="dl-sec-head">
            <em>02</em><h2>What a contact file includes</h2>
            <span className="count"><Link href="/people/michael-j-williams-los-angeles-ca">See a sample file →</Link></span>
          </div>
          <div className="dl-kv">
            {covers.map(([t, b]) => (
              <div key={t}><b>{t}</b><span>{b}</span></div>
            ))}
          </div>
        </section>

        <section className="dl-sec">
          <div className="dl-sec-head"><em>03</em><h2>More ways to search</h2></div>
          <div className="dl-grid c2">
            <div className="dl-panel ink">
              <p className="lab">Members</p>
              <h2>See who&apos;s searching for you</h2>
              <p className="fill">Verify your profile and we&apos;ll tell you when someone looks you up, and roughly where they searched from.</p>
              <Link href="/members/activity/wsfy" className="dl-btn accent" style={{ alignSelf: "flex-start" }}>Check my activity</Link>
            </div>
            <div className="dl-panel">
              <p className="lab">Reverse phone lookup</p>
              <h2>Who called me?</h2>
              <p>Put a name to an unknown number.</p>
              <form action="/phone-search" style={{ display: "flex", gap: 10, marginTop: "auto" }}>
                <label htmlFor="home-phone" className="sr-only">Phone number</label>
                <input id="home-phone" name="phone" inputMode="tel" placeholder="(310) 555-4521" className="dl-input" />
                <button className="dl-btn outline" style={{ flexShrink: 0 }}>Look up</button>
              </form>
            </div>
          </div>
        </section>

        <section className="dl-sec">
          <div className="dl-sec-head">
            <em>04</em><h2>From the blog</h2>
            <span className="count"><Link href="/blog">All articles →</Link></span>
          </div>
          <div className="dl-grid c3">
            {posts.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}
          </div>
        </section>

        <section className="dl-sec">
          <div className="dl-sec-head"><em>05</em><h2>Browse people by last name</h2></div>
          <nav className="dl-letters" aria-label="Last name directory">
            {LETTERS.map((l) => (
              <Link key={l} href={`/people-search/${l}`}>{l.toUpperCase()}</Link>
            ))}
          </nav>
        </section>
      </div>
    </>
  );
}
