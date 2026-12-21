"use client";

import "@/styles/t/forgot-password.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AuthShell, BackChevron, isEmail, recoveryStory } from "./AuthShell";
import { useCooldown } from "./useCooldown";

const TAGLINE = "Let's get you back into your account.";
const Back = () => <Link href="/login" className="back-link"><BackChevron /> Back to log in</Link>;

export function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  return (
    <AuthShell scope="pg-forgot-password" tagline={TAGLINE} story={recoveryStory}>
      <Back />
      <h2 className="form-heading">Reset your password</h2>
      <p className="form-sub">Enter your email and we&apos;ll send you a link to reset it.</p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!isEmail(email)) return setError(true);
          router.push(`/forgot-password/sent?email=${encodeURIComponent(email.trim())}`);
        }}
      >
        <div className="field">
          <label htmlFor="resetEmail">Email address</label>
          <input type="email" id="resetEmail" placeholder="you@example.com" autoComplete="email" autoFocus value={email}
            style={error ? { borderColor: "#B3261E" } : undefined} onChange={(e) => { setError(false); setEmail(e.target.value); }} />
        </div>
        <p className={`field-error${error ? " visible" : ""}`} role="alert">Enter a valid email address.</p>
        <button type="submit" className="btn-continue">Send reset link</button>
      </form>
    </AuthShell>
  );
}

export function ResetSent() {
  const email = useSearchParams().get("email");
  const [left, restart] = useCooldown(30);
  return (
    <AuthShell scope="pg-forgot-password" tagline={TAGLINE} story={recoveryStory}>
      <Back />
      <h2 className="form-heading">Check your email</h2>
      <p className="form-sub">
        If an account exists for <strong>{email || "your email"}</strong>, we&apos;ve sent a link to reset your password. It expires in 30 minutes.
      </p>
      <p className="form-sub" style={{ marginTop: "-18px" }}>
        Didn&apos;t get it? Check your spam folder, or <Link href="/forgot-password" className="resend-inline">try a different email</Link>.
      </p>
      <button type="button" className="btn-continue" disabled={left > 0} style={left > 0 ? { opacity: 0.5, cursor: "not-allowed" } : undefined} onClick={restart}>
        {left > 0 ? `Resend link (${left}s)` : "Resend link"}
      </button>
      <p className="demo-hint">
        Preview: no email is sent yet. <Link href="/reset-password">View the reset link &rarr;</Link>
      </p>
    </AuthShell>
  );
}

export function ResetPassword() {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<null | { pw: boolean; confirm: boolean }>(null);
  const [done, setDone] = useState(false);
  const red = { borderColor: "#B3261E" };
  return (
    <AuthShell scope="pg-forgot-password" tagline={TAGLINE} story={recoveryStory}>
      <Back />
      <h2 className="form-heading">{done ? "Password reset" : "Set a new password"}</h2>
      <p className="form-sub">{done ? "Your password has been updated. You can now log in with your new password." : "Choose a new password for your account."}</p>
      {done ? (
        <Link href="/login" className="btn-continue" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
          Continue to log in
        </Link>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const ok = pw.length >= 8 && pw === confirm;
            if (!ok) return setError({ pw: pw.length < 8, confirm: pw !== confirm });
            setDone(true);
          }}
        >
          <div className="field">
            <label htmlFor="newPassword">New password</label>
            <input type="password" id="newPassword" placeholder="At least 8 characters" autoComplete="new-password" autoFocus value={pw}
              style={error?.pw ? red : undefined} onChange={(e) => { setError(null); setPw(e.target.value); }} />
          </div>
          <div className="field" style={{ marginTop: "22px" }}>
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input type="password" id="confirmPassword" placeholder="Re-enter your password" autoComplete="new-password" value={confirm}
              style={error?.confirm ? red : undefined} onChange={(e) => { setError(null); setConfirm(e.target.value); }} />
          </div>
          <p className={`field-error${error ? " visible" : ""}`} role="alert">Passwords must match and be at least 8 characters.</p>
          <button type="submit" className="btn-continue">Reset password</button>
        </form>
      )}
    </AuthShell>
  );
}
