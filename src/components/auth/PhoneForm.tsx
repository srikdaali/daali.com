"use client";

import "@/styles/t/verify-phone.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertIcon, AuthShell, BackChevron, otpStory } from "./AuthShell";

function format(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 10);
  if (d.length > 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length > 3) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return d ? `(${d}` : "";
}

export function PhoneForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState(false);
  return (
    <AuthShell scope="pg-verify-phone" tagline="One code, no password to remember." story={otpStory("Quick & secure", "phone")}>
      <div className="form-top">
        <Link href="/signup" className="back-link"><BackChevron /> Back</Link>
        <span className="step-indicator">Step 1 of 3</span>
      </div>
      <h2 className="form-heading">Enter your phone number</h2>
      <p className="form-sub">We&apos;ll text you a 4-digit code to verify it&apos;s really you. Standard message rates may apply.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (phone.replace(/\D/g, "").length < 10) {
            setError(true);
            return;
          }
          router.push(`/signup/verify-phone-code?phone=${encodeURIComponent(phone)}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
        }}
      >
        <div className="phone-field">
          <span className="phone-prefix">+1</span>
          <input className="phone-input" type="tel" inputMode="tel" placeholder="(555) 123-4567" aria-label="Phone number" autoComplete="tel" autoFocus
            value={phone} style={error ? { borderColor: "#B3261E" } : undefined}
            onChange={(e) => { setError(false); setPhone(format(e.target.value)); }} />
        </div>
        <p className={`phone-error${error ? " visible" : ""}`} role="alert"><AlertIcon /> That doesn&apos;t look like a valid phone number.</p>
        <p className="field-hint">We&apos;ll only use this to verify your account, never to spam you.</p>
        <button type="submit" className="btn-continue">Send code</button>
        <p className="demo-hint">Preview: enter any 10-digit number to continue to the verification step.</p>
      </form>
    </AuthShell>
  );
}
