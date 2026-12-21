"use client";

import "@/styles/t/verify-otp.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { updateSession } from "@/lib/session";
import { AlertIcon, AuthShell, BackChevron, otpStory } from "./AuthShell";
import { useCooldown } from "./useCooldown";

const DEMO_CODE = "1234";

/** Step 2 of sign-up: enter the 4-digit code sent by email or text. */
export function OtpForm({ channel }: { channel: "email" | "phone" }) {
  const params = useSearchParams();
  const router = useRouter();
  const next = params.get("next") || "/members";
  const target = channel === "email" ? params.get("email") || "your email" : params.get("phone") || "your phone";
  const backHref = channel === "email" ? "/signup" : "/signup/verify-phone";
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const [verified, setVerified] = useState(false);
  const [left, restart] = useCooldown(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = digits.every((d) => d.length === 1);

  const setAt = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    setDigits((cur) => cur.map((x, j) => (j === i ? d : x)));
    setError(false);
    if (d && i < 3) refs.current[i + 1]?.focus();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complete) return;
    if (digits.join("") === DEMO_CODE) {
      setVerified(true);
      updateSession(channel === "email" ? { loggedIn: true, email: target } : { loggedIn: true, phone: target });
      setTimeout(() => router.push(next), 1200);
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setDigits(["", "", "", ""]);
        refs.current[0]?.focus();
      }, 400);
    }
  };

  return (
    <AuthShell scope="pg-verify-otp" tagline="One code, no password to remember." story={otpStory("Almost there", channel === "email" ? "inbox" : "phone")}>
      <div className="form-top">
        <Link href={backHref} className="back-link"><BackChevron /> Back</Link>
        <span className="step-indicator">Step 2 of 3</span>
      </div>
      <h2 className="form-heading">{verified ? "You're verified" : "Enter your code"}</h2>
      <p className="form-sub">
        {verified ? "Redirecting you to finish setting up your account…" : <>We sent a 4-digit code to <strong>{target}</strong>.</>}
      </p>
      {!verified && (
        <Link href={backHref} className="change-email">Not your {channel === "email" ? "email" : "number"}? Change it</Link>
      )}
      <form onSubmit={submit}>
        <div className={`otp-group${shake ? " shake" : ""}`}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              className={`otp-digit${d ? " filled" : ""}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              autoComplete={i === 0 ? "one-time-code" : undefined}
              aria-label={`Digit ${i + 1}`}
              autoFocus={i === 0}
              value={d}
              disabled={verified}
              style={verified ? { borderColor: "#8AA68C" } : undefined}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
              }}
              onPaste={(e) => {
                e.preventDefault();
                const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4).split("");
                setDigits((cur) => cur.map((x, j) => p[j] ?? x));
                refs.current[Math.min(p.length, 3)]?.focus();
              }}
            />
          ))}
        </div>
        <p className={`otp-error${error ? " visible" : ""}`} role="alert">
          <AlertIcon /> That code didn&apos;t match. Check your {channel === "email" ? "inbox" : "messages"} and try again.
        </p>
        {!verified && (
          <p className="resend-row">
            Didn&apos;t get it?{" "}
            <a href="#" style={left > 0 ? { pointerEvents: "none", opacity: 0.4 } : undefined} onClick={(e) => { e.preventDefault(); restart(); }}>
              Resend code
            </a>{" "}
            <span className="resend-timer">{left > 0 ? `(${left}s)` : ""}</span>
          </p>
        )}
        <button type="submit" className="btn-continue" disabled={!complete || verified} style={verified ? { background: "#1F5A44" } : undefined}>
          {verified ? "Verified ✓" : "Verify and continue"}
        </button>
        <p className="demo-hint">
          Preview: enter <strong>{DEMO_CODE}</strong> to verify, any other code to see the error state.
        </p>
      </form>
      <p className="trust-row">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 10V7A4 4 0 0 1 16 7V10" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        This code expires in 10 minutes
      </p>
    </AuthShell>
  );
}
