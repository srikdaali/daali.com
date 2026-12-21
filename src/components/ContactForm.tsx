"use client";

import { useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return <p className="card p-8 text-center font-display text-2xl">Thanks! We&apos;ll reply within one business day.</p>;
  return (
    <form className="card space-y-4 p-8" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input aria-label="Name" placeholder="Name" required className="field" />
        <input aria-label="Email" type="email" placeholder="Email" required className="field" />
      </div>
      <select aria-label="Topic" className="field" defaultValue="">
        <option value="" disabled>What can we help with?</option>
        <option>Membership & billing</option>
        <option>Correct or remove my information</option>
        <option>Technical problem</option>
        <option>Something else</option>
      </select>
      <textarea aria-label="Message" placeholder="Message" rows={5} required className="field" />
      <button className="btn-ink">Send message</button>
    </form>
  );
}
