"use client";

import { useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="dl-card paper" style={{ textAlign: "center" }}>
        <p className="dl-h2">Thanks, we got it.</p>
        <p className="dl-muted">We reply within one business day.</p>
      </div>
    );
  return (
    <form className="dl-card paper" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="dl-grid c2">
        <div className="dl-field"><label htmlFor="c-name">Name</label><input id="c-name" className="dl-input" required autoComplete="name" /></div>
        <div className="dl-field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" className="dl-input" required autoComplete="email" /></div>
      </div>
      <div className="dl-field">
        <label htmlFor="c-topic">Topic</label>
        <select id="c-topic" className="dl-input" defaultValue="Membership & billing">
          <option>Membership &amp; billing</option>
          <option>Correct or remove my information</option>
          <option>Technical problem</option>
          <option>Something else</option>
        </select>
      </div>
      <div className="dl-field"><label htmlFor="c-msg">Message</label><textarea id="c-msg" className="dl-input" rows={5} required /></div>
      <button className="dl-btn accent">Send message</button>
    </form>
  );
}
