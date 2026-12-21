"use client";

import "@/styles/t/signup-desktop.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { updateSession, useServerState } from "@/lib/session";
import { AuthShell, isEmail } from "./AuthShell";

export function SignupForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const nextQs = next ? `&next=${encodeURIComponent(next)}` : "";
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [note, setNote] = useState("");
  const { db } = useServerState();

  const cont = () => {
    if (!isEmail(email)) {
      setError(true);
      return;
    }
    router.push(`/signup/verify-email?email=${encodeURIComponent(email.trim())}${nextQs}`);
  };

  // Google and Apple sign-in are not connected yet. Without a database they create a demo session.
  const social = (provider: string) => {
    if (db) {
      setNote(`${provider === "google" ? "Google" : "Apple"} sign-in isn't connected yet. Use your email below for now.`);
      return;
    }
    updateSession({ loggedIn: true, email: `you@${provider}.example`, firstName: "Alex", lastName: "Rivera" });
    router.push(next || "/members");
  };

  return (
    <AuthShell
      scope="pg-signup-desktop"
      tagline="Find anyone, using billions of public records."
      story={
        <>
          <div className="story-content">
            <p className="eyebrow">Create your account</p>
            <h1 className="story-headline">
              Start finding<br />the people you&apos;re<br /><em>looking for.</em>
            </h1>
            <p className="story-sub">Join Daali to search billions of public records: phone numbers, addresses, and contact details for anyone.</p>
            <div className="stat-row">
              <div className="stat"><span className="stat-num">2.3B+</span><span className="stat-label">Records indexed</span></div>
              <div className="stat"><span className="stat-num">40M+</span><span className="stat-label">Searches monthly</span></div>
            </div>
          </div>
          <svg className="journey-svg" viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true">
            <path d="M -10 100 C 60 100, 90 40, 150 55 S 230 110, 290 75 S 370 20, 430 45 S 510 90, 560 60" fill="none" stroke="rgba(247,242,231,0.22)" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
            <circle cx="150" cy="55" r="3.5" fill="#8AA68C" />
            <circle cx="290" cy="75" r="3.5" fill="#8AA68C" />
            <circle cx="430" cy="45" r="3.5" fill="#8AA68C" />
            <circle cx="560" cy="60" r="5" fill="#FF4FCB" />
            <circle cx="560" cy="60" r="9" fill="none" stroke="#FF4FCB" strokeWidth="1" />
            <text x="560" y="42" className="journey-node-label today" textAnchor="end">You are here</text>
          </svg>
        </>
      }
    >
      <h2 className="form-heading">Sign up</h2>
      <p className="form-sub">You&apos;ll get full access to search results and can save the people you find.</p>
      <button type="button" className="oauth-btn" onClick={() => social("google")}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      </button>
      <button type="button" className="oauth-btn" onClick={() => social("apple")}>
        <svg width="16" height="18" viewBox="0 0 17 20" fill="#1B231F" aria-hidden="true">
          <path d="M14.02 10.62c-.02-2.1 1.72-3.1 1.8-3.15-1-1.46-2.55-1.66-3.1-1.68-1.32-.13-2.58.78-3.25.78-.67 0-1.7-.76-2.8-.74-1.44.02-2.77.84-3.5 2.13-1.5 2.6-.38 6.45 1.08 8.56.71 1.03 1.56 2.19 2.68 2.15 1.08-.04 1.49-.7 2.8-.7 1.3 0 1.68.7 2.82.68 1.16-.02 1.9-1.05 2.6-2.09.82-1.2 1.16-2.36 1.18-2.42-.03-.01-2.26-.87-2.28-3.45-.02-2.16 1.76-3.16 1.84-3.2-1-1.47-2.56-1.63-3.12-1.66l.25.79z" />
          <path d="M11.94 3.53c.58-.71.98-1.68.87-2.66-.84.03-1.86.56-2.46 1.27-.54.62-1.02 1.63-.9 2.58.94.07 1.9-.48 2.49-1.19z" />
        </svg>
        Continue with Apple
      </button>
      <button type="button" className="oauth-btn" onClick={() => router.push(`/signup/verify-phone${next ? `?next=${encodeURIComponent(next)}` : ""}`)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1B231F" strokeWidth="2" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        Continue with phone
      </button>
      <div className="divider-row">
        <div className="line"></div>
        <span>Or</span>
        <div className="line"></div>
      </div>
      <div className="field">
        <input type="email" id="signupEmail" aria-label="Email address" placeholder="Email address" autoComplete="email" value={email}
          style={error ? { borderColor: "#B3261E" } : undefined}
          onChange={(e) => { setError(false); setNote(""); setEmail(e.target.value); }}
          onKeyDown={(e) => e.key === "Enter" && cont()} />
      </div>
      <p className={`email-error${error || note ? " visible" : ""}`} role="alert">{note || "That doesn’t look like a valid email address."}</p>
      <button type="button" className="btn-continue" onClick={cont}>Continue</button>
      <div className="form-top">
        <Link href="/login" className="login-link">Already have an account? Log in</Link>
      </div>
      <p className="form-footer">
        By continuing, you agree to Daali&apos;s <Link href="/user-agreement">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    </AuthShell>
  );
}
