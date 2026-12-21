"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Prototype only: no real accounts yet. Submitting takes you to the member area.
export function AuthForm({ mode, plan }: { mode: "join" | "login"; plan?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        router.push("/members");
      }}
    >
      {mode === "join" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled id="first" label="First name"><input id="first" required className="field" autoComplete="given-name" /></Labeled>
          <Labeled id="last" label="Last name"><input id="last" required className="field" autoComplete="family-name" /></Labeled>
        </div>
      )}
      <Labeled id="email" label="Email"><input id="email" type="email" required className="field" autoComplete="email" /></Labeled>
      <Labeled id="password" label="Password">
        <input id="password" type="password" required minLength={8} className="field" autoComplete={mode === "join" ? "new-password" : "current-password"} />
      </Labeled>
      {mode === "join" && (
        <label className="flex items-start gap-3 text-sm text-muted">
          <input type="checkbox" required className="mt-1 h-4 w-4 accent-[var(--color-iris)]" />
          <span>
            I agree to the <a href="/user-agreement" className="font-semibold text-iris underline">Terms</a> and understand
            daali may not be used for FCRA purposes such as hiring or tenant screening.
          </span>
        </label>
      )}
      {plan && <input type="hidden" name="plan" value={plan} />}
      <button disabled={busy} className="btn-ink w-full disabled:opacity-60">
        {busy ? "One moment…" : mode === "join" ? "Create my account" : "Log in"}
      </button>
      <p className="text-center text-xs text-muted">Preview build: accounts and payments are not connected yet.</p>
    </form>
  );
}

function Labeled({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
    </div>
  );
}
