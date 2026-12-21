"use client";

import { useState } from "react";

export function OptOutForm() {
  const [done, setDone] = useState(false);
  if (done)
    return <p className="card p-8 text-center">Request received. Check your email to confirm, and we&apos;ll finish within five business days.</p>;
  return (
    <form className="card space-y-4 p-8" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input aria-label="First name" placeholder="First name" required className="field" />
        <input aria-label="Last name" placeholder="Last name" required className="field" />
        <input aria-label="City" placeholder="City" className="field" />
        <input aria-label="State" placeholder="State" className="field" />
      </div>
      <input aria-label="Email" type="email" placeholder="Email for confirmation" required className="field" />
      <fieldset className="space-y-2 text-sm">
        <legend className="mb-2 font-semibold">Request type</legend>
        {["Do not sell or share my personal information", "Remove my listing from search results", "Access or correct my information"].map((t, i) => (
          <label key={t} className="flex items-center gap-2"><input type="radio" name="type" defaultChecked={i === 0} className="accent-[var(--color-iris)]" />{t}</label>
        ))}
      </fieldset>
      <button className="btn-ink">Submit request</button>
    </form>
  );
}
