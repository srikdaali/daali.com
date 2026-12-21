import type { Metadata } from "next";
import { VerifyDialog } from "@/components/members/VerifyDialog";
import { demoMember } from "@/lib/data";

export const metadata: Metadata = { title: "Who's searching for you" };

export default function WhoIsSearching() {
  return (
    <div className="dl-split">
      <section className="dl-panel">
        <p className="lab">Recent interest in your name</p>
        <h2>{demoMember.searchedBy.length} lookups in the last month</h2>
        <p>We show the area a search came from, never the person behind it.</p>
        <ul className="dl-rows">
          {demoMember.searchedBy.map((s, i) => (
            <li key={i}>
              <span>
                <b style={{ fontWeight: 600 }}>{s.who}</b>
                <span className="dl-muted" style={{ display: "block", fontSize: 13 }}>{s.reason}</span>
              </span>
              <span className="m">{s.when}</span>
            </li>
          ))}
        </ul>
      </section>
      <aside className="dl-panel ink">
        <p className="lab">Alerts</p>
        <h2>Know next time</h2>
        <p>Verify your profile and we&apos;ll email you when someone searches your name.</p>
        <VerifyDialog label="Turn on alerts" />
      </aside>
    </div>
  );
}
