import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { SearchHistory } from "@/components/members/SearchHistory";
import { VerifyDialog } from "@/components/members/VerifyDialog";
import { demoMember, posts } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

const checks = ["Local, state & federal court filings", "Civil & criminal records", "Judgments & liens", "Foreclosures & bankruptcies", "Sensitive legal information"];
const connections = [
  ["family", "Family & friends"],
  ["neighbors", "Neighbors"],
  ["classmates", "Classmates"],
] as const;

export default function Dashboard() {
  const me = demoMember;
  return (
    <>
      <div className="dl-grid c3">
        <section className="dl-panel">
          <p className="lab">01 · My profile</p>
          <h2>See what&apos;s public about you</h2>
          <div className="fill" style={{ display: "grid", placeItems: "center", padding: "12px 0 20px" }}>
            <span className="dl-avatar" style={{ width: 72, height: 72, fontSize: 26 }}>{me.firstName[0]}{me.lastName[0]}</span>
          </div>
          <p>Verify your details to get a summary of every public record tied to your name.</p>
          <VerifyDialog />
        </section>

        <section className="dl-panel">
          <p className="lab">02 · Who&apos;s searching for you</p>
          <h2>{me.searchedBy.length} recent lookups</h2>
          <ul className="dl-rows fill" style={{ marginBottom: 16 }}>
            {me.searchedBy.slice(0, 2).map((s) => (
              <li key={s.who + s.when}>
                <span>{s.who}</span>
                <span className="m">{s.when}</span>
              </li>
            ))}
          </ul>
          <Link href="/members/activity/wsfy" className="dl-btn ghost block">See all activity</Link>
        </section>

        <section className="dl-panel">
          <p className="lab">03 · Background report</p>
          <h2>Check your own record</h2>
          <p>We look for:</p>
          <ul className="dl-checks fill">
            {checks.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <VerifyDialog label="Run my report" variant="ink" />
        </section>

        <section className="dl-panel">
          <p className="lab">04 · Search history</p>
          <h2>Recent searches</h2>
          <div className="fill"><SearchHistory limit={3} /></div>
          <Link href="/members/find-people#history" className="dl-link" style={{ alignSelf: "flex-start", marginTop: 12, fontSize: 14 }}>View full history</Link>
        </section>

        <section className="dl-panel">
          <p className="lab">05 · Connections</p>
          <h2>The people around you</h2>
          <ul className="dl-rows fill">
            {connections.map(([id, label]) => (
              <li key={id}>
                <Link href={`/members/find-people#${id}`}>{label}</Link>
                <span className="m">→</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="dl-panel ink">
          <p className="lab">06 · Astrology</p>
          <h2>Your stars this week</h2>
          <div className="fill" style={{ display: "grid", placeItems: "center", padding: "8px 0 16px" }}>
            <svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#8AA68C" strokeOpacity=".6" />
              <circle cx="60" cy="60" r="34" fill="none" stroke="#FF4FCB" strokeOpacity=".7" strokeDasharray="1 5" strokeLinecap="round" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <circle key={i} cx={60 + Math.cos(a) * 50} cy={60 + Math.sin(a) * 50} r="2.5" fill="#8AA68C" />;
              })}
              <circle cx="60" cy="60" r="7" fill="#FF4FCB" />
            </svg>
          </div>
          <p>Verify your birthday to get your sun sign and a fresh horoscope every Monday.</p>
          <VerifyDialog label="Add my birthday" />
        </section>
      </div>

      <section className="dl-sec">
        <div className="dl-sec-head"><em>07</em><h2>From the blog</h2></div>
        <div className="dl-grid c3">
          {posts.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </section>
    </>
  );
}
