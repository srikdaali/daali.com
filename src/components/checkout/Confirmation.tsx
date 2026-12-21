"use client";

import "@/styles/t/confirmation.css";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fullName, getPerson, location, people } from "@/lib/data";
import { BrandMark } from "../Brand";

const dots: [string, string, number, string, number][] = [
  ["18%", "22%", 5, "var(--accent-bright)", 0.55],
  ["62%", "16%", 4, "var(--sage)", 0.5],
  ["30%", "10%", 3, "var(--parchment)", 0.4],
  ["20%", "80%", 4, "var(--sage)", 0.5],
  ["60%", "86%", 5, "var(--accent-bright)", 0.5],
  ["38%", "92%", 3, "var(--parchment)", 0.4],
];
const sparks: [string, string, number, string, number][] = [
  ["12%", "32%", 12, "#8AA68C", 0.5],
  ["15%", "70%", 10, "#FF4FCB", 0.45],
  ["68%", "68%", 9, "#F7F2E7", 0.4],
];

export function Confirmation() {
  const params = useSearchParams();
  const single = params.get("plan") === "single";
  const p = getPerson(params.get("person") ?? "") ?? people[0];
  return (
    <div className="pg-confirmation">
      <div className="success-band">
        <div className="confetti" aria-hidden="true">
          {dots.map(([top, left, s, bg, o], i) => (
            <span key={i} className="confetti-dot" style={{ top, left, width: s, height: s, background: bg, opacity: o }}></span>
          ))}
          {sparks.map(([top, left, s, c, o], i) => (
            <svg key={i} className="confetti-spark" style={{ top, left }} width={s} height={s} viewBox="0 0 24 24" fill="none" opacity={o}>
              <path d="M12 2V8M12 16V22M2 12H8M16 12H22" stroke={c} strokeWidth="2" strokeLinecap="round" />
            </svg>
          ))}
        </div>
        <div className="band-content">
          <div className="band-top">
            <Link href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
              <BrandMark tone="dark" />
              <span className="brand-name">daali</span>
            </Link>
          </div>
          <span className="status-tag">Order confirmed</span>
          <div className="success-badge-wrap">
            <div className="success-glow"></div>
            <div className="success-badge">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 13L10 18L19 7" stroke="#0E2620" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <h1 className="band-headline">
            {single ? (
              <>{fullName(p)}&apos;s file is <em>ready.</em></>
            ) : (
              <>Welcome to <em>Daali Unlimited.</em></>
            )}
          </h1>
          <p className="band-subtext">
            {single
              ? `You're all set. Everything you found on ${p.firstName} is ready to view.`
              : "You're all set. Dive in and start searching anyone, anytime."}
          </p>
        </div>
      </div>
      <div className="body-wrap">
        <div className="identity-card">
          <div className="identity-row">
            <div>
              <p className="identity-name">{fullName(p)}</p>
              <p className="identity-meta">Age {p.age} &nbsp;·&nbsp; {location(p)}</p>
            </div>
            <div className="identity-check">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 13L10 18L19 7" stroke="#0E2620" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <Link href={`/people/${p.slug}`} className="btn-primary">
            View all of {p.firstName}&apos;s Contact Info
          </Link>
        </div>
        <p className="helper-links">
          Need help? <Link href="/contact-us">Contact support</Link>
          {!single && (
            <> &nbsp;·&nbsp; <Link href="/members/my-account">Manage subscription</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
