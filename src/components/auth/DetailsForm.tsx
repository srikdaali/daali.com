"use client";

import "@/styles/t/login.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { registerAction } from "@/app/actions";
import { replaceSession, updateSession } from "@/lib/session";
import { AuthShell, BackChevron, SecurityStory, isEmail } from "./AuthShell";

/** Step 3 of sign-up: name and password. Creates the account in the database. */
export function DetailsForm() {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next") || "/members";
  const verifiedEmail = params.get("email") ?? "";
  const phone = params.get("phone") ?? "";
  const [f, setF] = useState({ firstName: "", lastName: "", email: verifiedEmail, password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    setF((cur) => ({ ...cur, [k]: e.target.value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.firstName.trim() || !f.lastName.trim()) return setError("Enter your first and last name.");
    if (!isEmail(f.email)) return setError("Enter a valid email address.");
    if (f.password.length < 8) return setError("Use at least 8 characters for your password.");
    setBusy(true);
    const r = await registerAction(f).catch(() => ({ ok: false as const, error: "Something went wrong. Try again." }));
    setBusy(false);
    if (r.ok) {
      replaceSession(r.session);
      router.push(next);
    } else if (r.error === "nodb") {
      // No database connected: keep the demo session in this browser only.
      updateSession({ loggedIn: true, email: f.email.trim(), phone, firstName: f.firstName.trim(), lastName: f.lastName.trim() });
      router.push(next);
    } else {
      setError(r.error);
    }
  };

  return (
    <AuthShell
      scope="pg-login"
      tagline="Almost done."
      story={
        <SecurityStory
          eyebrow="Last step"
          headline={<>Tell us<br />who you<br /><em>are.</em></>}
          sub="Your name helps us show you what's public about you. Your password keeps your searches and saved files private."
          items={[
            ["lock", "Stored safely", "Passwords are stored only as a salted hash, never as plain text."],
            ["check", "Your history stays yours", "Searches and unlocked files are tied to your account, not this browser."],
          ]}
        />
      }
    >
      <div className="row-between" style={{ marginBottom: 16 }}>
        <Link href="/signup" className="forgot-link" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <BackChevron /> Back
        </Link>
        <span className="forgot-link" style={{ textDecoration: "none" }}>Step 3 of 3</span>
      </div>
      <h2 className="form-heading">Create your account</h2>
      <p className="form-sub">{phone ? <>Phone <strong>{phone}</strong> verified.</> : verifiedEmail ? <>Email <strong>{verifiedEmail}</strong> verified.</> : "Fill in your details."}</p>
      <form onSubmit={submit} noValidate>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <input id="firstName" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} />
          </div>
          <div className="field">
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" autoComplete="family-name" value={f.lastName} onChange={set("lastName")} />
          </div>
        </div>
        {!verifiedEmail && (
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set("email")} />
          </div>
        )}
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={f.password} onChange={set("password")} />
        </div>
        <p className={`login-error${error ? " visible" : ""}`} role="alert">{error}</p>
        <button type="submit" className="btn-login" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="join-block">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link>
      </p>
    </AuthShell>
  );
}
