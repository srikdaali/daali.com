"use client";

import "@/styles/t/login.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { loginAction } from "@/app/actions";
import { replaceSession, updateSession } from "@/lib/session";
import { AuthShell, isEmail } from "./AuthShell";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/members";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<null | { email: boolean; password: boolean }>(null);
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailOk = isEmail(email);
    const passwordOk = password.trim().length > 0;
    if (!emailOk || !passwordOk) {
      setError({ email: !emailOk, password: !passwordOk });
      return;
    }
    setBusy(true);
    const r = await loginAction({ email, password }).catch(() => ({ ok: false as const, error: "Something went wrong. Try again." }));
    setBusy(false);
    if (r.ok) {
      replaceSession(r.session);
      router.push(next);
      return;
    }
    if (r.error !== "nodb") {
      setServerError(r.error);
      return;
    }
    // No database connected: any valid email and password signs you in to a demo account.
    const name = email.split("@")[0].split(/[._-]/);
    updateSession((s) => ({
      loggedIn: true,
      email,
      firstName: s.firstName || (name[0] ? name[0][0].toUpperCase() + name[0].slice(1) : ""),
      lastName: s.lastName || (name[1] ? name[1][0].toUpperCase() + name[1].slice(1) : ""),
    }));
    router.push(next);
  };

  const clear = () => {
    setError(null);
    setServerError("");
  };
  const red = { borderColor: "#B3261E" };

  return (
    <AuthShell
      scope="pg-login"
      tagline="Find anyone, anywhere, for any reason."
      story={
        <>
          <div className="story-content">
            <p className="eyebrow">Welcome back</p>
            <h1 className="story-headline">
              Find anyone.<br />Anywhere.<br /><em>Any reason.</em>
            </h1>
            <p className="story-sub">
              Search billions of public records to find phone numbers, addresses, and contact details for anyone. Reconnect, verify, or track someone down.
            </p>
          </div>
          <svg className="journey-svg" viewBox="0 0 560 140" preserveAspectRatio="none" aria-hidden="true">
            <path d="M -10 100 C 60 100, 90 40, 150 55 S 230 110, 290 75 S 370 20, 430 45 S 510 90, 570 60" fill="none" stroke="rgba(247,242,231,0.22)" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
            <circle cx="150" cy="55" r="3.5" fill="#8AA68C" />
            <circle cx="290" cy="75" r="3.5" fill="#8AA68C" />
            <circle cx="430" cy="45" r="3.5" fill="#8AA68C" />
            <circle cx="570" cy="60" r="5" fill="#FF4FCB" />
            <circle cx="570" cy="60" r="9" fill="none" stroke="#FF4FCB" strokeWidth="1" />
            <text x="150" y="42" className="journey-node-label" textAnchor="middle">2019</text>
            <text x="290" y="94" className="journey-node-label" textAnchor="middle">2022</text>
            <text x="430" y="32" className="journey-node-label" textAnchor="middle">2024</text>
            <text x="540" y="48" className="journey-node-label today" textAnchor="middle">Today</text>
          </svg>
        </>
      }
    >
      <h2 className="form-heading">Log in</h2>
      <p className="form-sub">Enter your details to continue.</p>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email" value={email}
            style={error?.email ? red : undefined} onChange={(e) => { clear(); setEmail(e.target.value); }} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" placeholder="••••••••" autoComplete="current-password" value={password}
            style={error?.password ? red : undefined} onChange={(e) => { clear(); setPassword(e.target.value); }} />
        </div>
        <p className={`login-error${error || serverError ? " visible" : ""}`} role="alert">{serverError || "Enter a valid email and password to continue."}</p>
        <div className="row-between">
          <Link href="/forgot-password" className="forgot-link">Forgot your password?</Link>
        </div>
        <button type="submit" className="btn-login" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>

      <div className="divider-row">
        <div className="line"></div>
        <span>or</span>
        <div className="line"></div>
      </div>
      <p className="join-block">
        New here? <Link href="/signup">Create an account</Link>
      </p>
    </AuthShell>
  );
}
