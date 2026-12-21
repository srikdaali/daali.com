"use client";

import { useRef, useState } from "react";
import { demoMember } from "@/lib/data";

// Identity check used before showing a member their own profile, report or horoscope.
// The prototype only collects the fields; nothing is sent anywhere.
export function VerifyDialog({ label = "Verify my identity", variant = "accent" }: { label?: string; variant?: "accent" | "ink" | "outline" }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);
  const me = demoMember;
  return (
    <>
      <button type="button" className={`dl-btn ${variant} block`} onClick={() => { setDone(false); ref.current?.showModal(); }}>
        {label}
      </button>
      <dialog ref={ref} className="dl-dialog" aria-labelledby="verify-title">
        {done ? (
          <form method="dialog">
            <p className="dl-eyebrow">Demo</p>
            <h2 id="verify-title" className="dl-h3">Thanks, you&apos;re verified.</h2>
            <p className="dl-muted" style={{ fontSize: 14, margin: "0 0 20px" }}>
              In the live site this unlocks your profile, background report and weekly horoscope.
            </p>
            <button className="dl-btn ink block">Done</button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
          >
            <p className="dl-eyebrow">Verify identity</p>
            <h2 id="verify-title" className="dl-h3">Confirm a few details</h2>
            <p className="dl-muted" style={{ fontSize: 14, margin: "0 0 20px" }}>
              We match these to public records so we only show you information about you.
            </p>
            <div className="dl-grid c2" style={{ gap: 12 }}>
              <div className="dl-field"><label htmlFor="v-first">First name</label><input id="v-first" className="dl-input" defaultValue={me.firstName} required /></div>
              <div className="dl-field"><label htmlFor="v-last">Last name</label><input id="v-last" className="dl-input" defaultValue={me.lastName} required /></div>
            </div>
            <div className="dl-field"><label htmlFor="v-dob">Date of birth</label><input id="v-dob" type="date" className="dl-input" required /></div>
            <div className="dl-grid c2" style={{ gap: 12 }}>
              <div className="dl-field"><label htmlFor="v-city">City</label><input id="v-city" className="dl-input" defaultValue={me.city} required /></div>
              <div className="dl-field"><label htmlFor="v-zip">ZIP</label><input id="v-zip" className="dl-input" defaultValue={me.zip} inputMode="numeric" pattern="[0-9]{5}" required /></div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="dl-btn ghost" onClick={() => ref.current?.close()}>Cancel</button>
              <button className="dl-btn accent" style={{ flex: 1 }}>Verify</button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
