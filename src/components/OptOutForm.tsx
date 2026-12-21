"use client";

import { useState } from "react";

export function OptOutForm() {
  const [done, setDone] = useState(false);
  if (done)
    return (
      <div className="dl-card paper" style={{ textAlign: "center" }}>
        <p className="dl-h2">Request received.</p>
        <p className="dl-muted">Check your email to confirm. We finish most requests within five business days.</p>
      </div>
    );
  return (
    <form className="dl-card paper" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <div className="dl-grid c2">
        <div className="dl-field"><label htmlFor="o-first">First name</label><input id="o-first" className="dl-input" required /></div>
        <div className="dl-field"><label htmlFor="o-last">Last name</label><input id="o-last" className="dl-input" required /></div>
        <div className="dl-field"><label htmlFor="o-city">City</label><input id="o-city" className="dl-input" /></div>
        <div className="dl-field"><label htmlFor="o-state">State</label><input id="o-state" className="dl-input" /></div>
      </div>
      <div className="dl-field"><label htmlFor="o-email">Email for confirmation</label><input id="o-email" type="email" className="dl-input" required /></div>
      <fieldset style={{ border: 0, padding: 0, margin: "0 0 22px" }}>
        <legend className="dl-label">Request type</legend>
        {["Do not sell or share my personal information", "Remove my listing from search results", "Access or correct my information"].map((t, i) => (
          <label key={t} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14.5, padding: "6px 0" }}>
            <input type="radio" name="type" defaultChecked={i === 0} style={{ accentColor: "var(--accent)" }} /> {t}
          </label>
        ))}
      </fieldset>
      <button className="dl-btn accent">Submit request</button>
    </form>
  );
}
