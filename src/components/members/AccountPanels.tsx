"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { demoMember, formatDate, plans } from "@/lib/data";
import { cancelMembershipAction, logoutAction } from "@/app/actions";
import { replaceSession, signOut, updateSession, useServerState, useSession } from "@/lib/session";

export function AccountPanels() {
  const s = useSession();
  const router = useRouter();
  const { db } = useServerState();
  const me = demoMember;
  const subscribed = s.plan === "unlimited" || (!db && !s.loggedIn); // the logged-out demo shows the sample member
  const name = s.loggedIn && s.firstName ? `${s.firstName} ${s.lastName}`.trim() : `${me.firstName} ${me.lastName}`;
  const email = s.loggedIn && s.email ? s.email : "alex.rivera@example.com";

  return (
    <div className="dl-grid c2" style={{ alignItems: "start" }}>
      <section className="dl-panel">
        <p className="lab">Membership</p>
        <h2>{subscribed ? plans[0].name : "No active plan"}</h2>
        <ul className="dl-rows" style={{ marginBottom: 20 }}>
          <li><span className="dl-muted">Status</span><b>{subscribed ? "Active" : "Inactive"}</b></li>
          {subscribed && <li><span className="dl-muted">Renews on</span><b>{formatDate(me.renews)}</b></li>}
          <li><span className="dl-muted">Price</span><b>{subscribed ? plans[0].total : "—"}</b></li>
          <li><span className="dl-muted">Single files unlocked</span><b>{s.unlocked.length}</b></li>
        </ul>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {subscribed ? (
            <button
              type="button"
              className="dl-btn ghost"
              onClick={async () => {
                if (!s.loggedIn) return;
                if (db) {
                  const r = await cancelMembershipAction();
                  if (r.ok) replaceSession(r.session);
                } else updateSession({ plan: "none" });
              }}
              disabled={!s.loggedIn}
              title={s.loggedIn ? undefined : "Log in to manage a membership"}
            >
              Cancel membership
            </button>
          ) : (
            <Link href="/checkout" className="dl-btn accent">Start {plans[0].name}</Link>
          )}
        </div>
      </section>

      <section className="dl-panel">
        <p className="lab">Profile</p>
        <h2>{name}</h2>
        <ul className="dl-rows" style={{ marginBottom: 20 }}>
          <li><span className="dl-muted">Email</span><b>{email}</b></li>
          <li><span className="dl-muted">Location</span><b>{me.city}, {me.state} {me.zip}</b></li>
          <li><span className="dl-muted">Password</span><Link href="/forgot-password">Change</Link></li>
        </ul>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <Link href="/privacyrequest" className="dl-link" style={{ fontSize: 14 }}>Privacy choices &amp; listing removal</Link>
          {s.loggedIn && (
            <button type="button" className="dl-btn ghost" style={{ marginLeft: "auto" }} onClick={async () => { await logoutAction().catch(() => {}); signOut(); router.push("/"); }}>
              Log out
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
