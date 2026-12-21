"use client";

import "@/styles/t/payment.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { fullName, getPerson, location, people } from "@/lib/data";
import { purchaseAction } from "@/app/actions";
import { replaceSession, updateSession } from "@/lib/session";
import { BrandMark } from "../Brand";

type Method = "paypal" | "card" | "venmo" | "apple" | "google";
type Plan = "unlimited" | "single";

const methodCopy: Record<Exclude<Method, "card">, { redirect: string; label: string }> = {
  paypal: { redirect: "You'll be redirected to PayPal to complete your purchase securely.", label: "PayPal" },
  venmo: { redirect: "You'll be redirected to Venmo to complete your purchase securely.", label: "Venmo" },
  apple: { redirect: "You'll confirm this purchase with Apple Pay using Face ID or Touch ID.", label: "Apple Pay" },
  google: { redirect: "You'll confirm this purchase using your saved Google Pay details.", label: "Google Pay" },
};

const LockSm = ({ size = 13, stroke = "#0E2620", w = 2.2 }: { size?: number; stroke?: string; w?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="10" width="16" height="10" rx="2" stroke={stroke} strokeWidth={w} />
    <path d="M8 10V7A4 4 0 0 1 16 7V10" stroke={stroke} strokeWidth={w} />
  </svg>
);

const blurDigits = (s: string) => s.replace(/\d/g, "•");

function MethodRow({ id, current, onSelect, children }: { id: Method; current: Method; onSelect: (m: Method) => void; children: React.ReactNode }) {
  return (
    <div
      className={`method-row${current === id ? " active" : ""}`}
      role="radio"
      aria-checked={current === id}
      tabIndex={0}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(id);
        }
      }}
    >
      <span className="method-radio"></span>
      <span className="method-label">{children}</span>
    </div>
  );
}

export function Checkout() {
  const params = useSearchParams();
  const router = useRouter();
  const p = getPerson(params.get("person") ?? "") ?? people[0];
  const [plan, setPlan] = useState<Plan>(params.get("plan") === "single" ? "single" : "unlimited");
  const [method, setMethod] = useState<Method>("paypal");
  const [certify, setCertify] = useState(false);
  const [error, setError] = useState(false);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  const subscription = plan === "unlimited";
  const buttonText =
    method === "card" ? (subscription ? "Unlock Unlimited Files" : "Unlock File") : `Continue to ${methodCopy[method].label}`;
  const phone = p.phones[0].number;
  const email = p.emails[0].address;
  const [local, domain] = email.split("@");
  const street = p.addresses[0];
  const clear = () => {
    setError(false);
    setBad({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    let ok = certify;
    if (method === "card") {
      const b = {
        number: card.number.replace(/\D/g, "").length < 15,
        expiry: card.expiry.replace(/\D/g, "").length !== 4,
        cvc: card.cvc.length < 3,
        name: card.name.trim().length < 2,
      };
      setBad(b);
      if (Object.values(b).some(Boolean)) ok = false;
    }
    if (!ok) {
      setError(true);
      return;
    }
    // No payment provider is connected yet: no money moves and card details are never sent.
    setBusy(true);
    setServerError("");
    const r = await purchaseAction({ plan, personSlug: p.slug }).catch(() => ({ ok: false as const, error: "Something went wrong. Try again." }));
    setBusy(false);
    if (!r.ok && r.error === "login") {
      const back = `/checkout?plan=${plan}&person=${encodeURIComponent(p.slug)}`;
      router.push(`/signup?next=${encodeURIComponent(back)}`);
      return;
    }
    if (!r.ok && r.error !== "nodb") {
      setServerError(r.error);
      return;
    }
    if (r.ok) {
      replaceSession(r.session);
      router.push(`/checkout/confirmed?plan=${plan}&person=${encodeURIComponent(p.slug)}`);
      return;
    }
    // No database connected: record the purchase in the demo session only.
    updateSession((s) => ({
      loggedIn: true,
      plan: subscription ? "unlimited" : s.plan,
      unlocked: subscription ? s.unlocked : [...new Set([...s.unlocked, p.slug])],
    }));
    router.push(`/checkout/confirmed?plan=${plan}&person=${encodeURIComponent(p.slug)}`);
  };


  const field = (k: keyof typeof card) => ({
    value: card[k],
    style: bad[k] ? { borderColor: "#B3261E" } : undefined,
  });

  return (
    <div className="pg-payment">
      <div className="mobile-topbar">
        <div className="brand-row">
          <Link href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
            <BrandMark size={24} />
            <span className="brand-name" style={{ fontSize: "19px" }}>daali</span>
          </Link>
        </div>
        <p className="mobile-tagline">View full contact information on {p.firstName}.</p>
        <div className="mobile-teaser">
          <div>
            <p className="mobile-teaser-name">{fullName(p)}</p>
            <p className="mobile-teaser-meta">Age {p.age} &nbsp;·&nbsp; {location(p)}</p>
          </div>
          <div className="mobile-teaser-lock"><LockSm size={9} w={2.4} /></div>
        </div>
        <ul className="mobile-peek-list">
          <li className="mobile-peek-item">
            <span>{phone.slice(0, 5)} <span className="blur">{blurDigits(phone.slice(6))}</span></span>
            {p.phones.length > 1 && <span className="mobile-peek-more">+{p.phones.length - 1} more</span>}
          </li>
          <li className="mobile-peek-item">
            <span>{local.slice(0, 3)}<span className="blur">••••</span>@{domain}</span>
            {p.emails.length > 1 && <span className="mobile-peek-more">+{p.emails.length - 1} more</span>}
          </li>
        </ul>
      </div>

      <div className="panel-story">
        <div className="brand-row">
          <Link href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
            <BrandMark tone="dark" />
            <span className="brand-name">daali</span>
          </Link>
        </div>
        <div className="reveal-content">
          <h1 className="reveal-headline">
            You&apos;re one step from <em>everything</em> on <span className="nowrap-name">{fullName(p)}</span>.
          </h1>
          <p className="reveal-subtext">View full contact information on {p.firstName}.</p>
          <div className="identity-map-card">
            <div className="identity-row">
              <div>
                <p className="reveal-name">{fullName(p)}</p>
                <p className="reveal-meta">Age {p.age} &nbsp;·&nbsp; {location(p)}</p>
              </div>
              <div className="identity-lock"><LockSm /></div>
            </div>
            <div className="mini-map">
              <svg className="grid" viewBox="0 0 280 100" preserveAspectRatio="none" aria-hidden="true">
                <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                  <line x1="0" y1="28" x2="280" y2="20" />
                  <line x1="0" y1="65" x2="280" y2="72" />
                  <line x1="55" y1="0" x2="48" y2="100" />
                  <line x1="140" y1="0" x2="148" y2="100" />
                  <line x1="205" y1="0" x2="200" y2="100" />
                </g>
              </svg>
              <div className="map-pin" style={{ top: "38px", left: "128px" }}><div className="map-pin-dot"></div></div>
              <span className="map-label">Approx. location &nbsp;·&nbsp; {location(p)}</span>
            </div>
          </div>
          <p className="peek-title">What we found</p>
          <ul className="peek-list">
            <li className="peek-item">
              <span className="peek-item-main">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" stroke="#FF4FCB" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
                {phone.slice(0, 5)} <span className="blur">{blurDigits(phone.slice(6, 9))}</span>-<span className="blur">{blurDigits(phone.slice(10))}</span>
              </span>
              {p.phones.length > 1 && <span className="peek-more">+{p.phones.length - 1} more</span>}
            </li>
            <li className="peek-item">
              <span className="peek-item-main">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" stroke="#FF4FCB" strokeWidth="1.6" />
                  <path d="M2 7L12 13L22 7" stroke="#FF4FCB" strokeWidth="1.6" />
                </svg>
                {local.slice(0, 3)}<span className="blur">••••</span>@{domain}
              </span>
              {p.emails.length > 1 && <span className="peek-more">+{p.emails.length - 1} more</span>}
            </li>
            <li className="peek-item">
              <span className="peek-item-main">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 21C12 21 5 14.5 5 9.5C5 5.36 8.36 2 12.5 2C16.64 2 20 5.36 20 9.5C20 14.5 12 21 12 21Z" stroke="#FF4FCB" strokeWidth="1.6" strokeLinejoin="round" />
                  <circle cx="12.5" cy="9.5" r="2.5" stroke="#FF4FCB" strokeWidth="1.6" />
                </svg>
                <span className="blur">••••</span> {street.street.replace(/^\d+\s*/, "")}, {street.city}, {street.state}
              </span>
              {p.addresses.length > 1 && <span className="peek-more">+{p.addresses.length - 1} more</span>}
            </li>
          </ul>
          <div className="trust-band">
            <div className="trust-col">
              <div className="trust-icon"><LockSm stroke="#FF4FCB" w={1.6} /></div>
              <p className="trust-col-label">Encrypted</p>
              <p className="trust-col-desc">Payment details never stored.</p>
            </div>
            <div className="trust-col">
              <div className="trust-icon">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z" stroke="#FF4FCB" strokeWidth="1.6" />
                  <circle cx="12" cy="12" r="3" stroke="#FF4FCB" strokeWidth="1.6" />
                </svg>
              </div>
              <p className="trust-col-label">Confidential</p>
              <p className="trust-col-desc">They&apos;ll never know you looked.</p>
            </div>
            <div className="trust-col trust-col-stat">
              <div className="trust-icon">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 18L9 12L13 15L20 6" stroke="#FF4FCB" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M15 6H20V11" stroke="#FF4FCB" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="stat-num">2,847</p>
              <p className="trust-col-desc">files unlocked this week</p>
            </div>
          </div>
        </div>
        <p className="footer-note">DAALI&nbsp;&nbsp;·&nbsp;&nbsp;FIND WHO YOU&apos;RE LOOKING FOR</p>
      </div>

      <div className="panel-form">
        <div className="form-wrap">
          <h2 className="form-heading">Complete your purchase</h2>
          <div className="card order-card">
            <p className="card-title">Choose your plan</p>
            <div className="plan-list" role="radiogroup" aria-label="Plan">
              {([
                ["unlimited", "Daali Unlimited", "Unlimited files · cancel anytime", "$4.95", "/mo"],
                ["single", "Complete Contact File", "This file only · one-time payment", "$9.95", ""],
              ] as const).map(([id, name, desc, price, sub]) => (
                <div
                  key={id}
                  className={`plan-row${id === "unlimited" ? " plan-row-recommended" : ""}${plan === id ? " active" : ""}`}
                  role="radio"
                  aria-checked={plan === id}
                  tabIndex={0}
                  onClick={() => setPlan(id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setPlan(id))}
                >
                  <span className="plan-radio"></span>
                  <div className="plan-info">
                    <p className="plan-name">{name}</p>
                    <p className="plan-desc">{desc}</p>
                  </div>
                  <div className="plan-price-wrap">
                    <span className={`plan-badge${id === "single" ? " plan-badge-spacer" : ""}`}>Best value</span>
                    <p className="plan-price">
                      {price}
                      {sub && <span className="plan-price-sub">{sub}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <hr className="order-divider" />
            <div className="order-total-row">
              <span className="order-total-label">Total today</span>
              <span className="order-total-price">{subscription ? "$4.95/mo" : "$9.95"}</span>
            </div>
          </div>

          <div className="card">
            <div className="card-title-row">
              <p className="card-title">Payment method</p>
              <span className="secure-tag-light">Secure checkout</span>
            </div>
            <form onSubmit={submit} noValidate>
              <div className="method-list" role="radiogroup" aria-label="Payment method">
                <MethodRow id="paypal" current={method} onSelect={setMethod}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M7 4H15C18 4 20 6 19.5 9C19 12.5 16.5 14 13.5 14H10.5L9.5 20H6L7 4Z" stroke="#003087" strokeWidth="1.7" strokeLinejoin="round" />
                  </svg>
                  PayPal
                </MethodRow>
                <MethodRow id="card" current={method} onSelect={setMethod}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M2 10H22" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  Credit or debit card
                </MethodRow>
                {method === "card" && (
                  <div className="card-fields">
                    <div className="field">
                      <label htmlFor="cardNumber">Card number</label>
                      <input type="text" id="cardNumber" inputMode="numeric" placeholder="1234 1234 1234 1234" autoComplete="cc-number" {...field("number")}
                        onChange={(e) => { clear(); setCard({ ...card, number: (e.target.value.replace(/\D/g, "").slice(0, 16).match(/.{1,4}/g) ?? []).join(" ") }); }} />
                    </div>
                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="cardExpiry">Expiry</label>
                        <input type="text" id="cardExpiry" inputMode="numeric" placeholder="MM / YY" autoComplete="cc-exp" {...field("expiry")}
                          onChange={(e) => { clear(); const d = e.target.value.replace(/\D/g, "").slice(0, 4); setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d }); }} />
                      </div>
                      <div className="field">
                        <label htmlFor="cardCvc">CVC</label>
                        <input type="text" id="cardCvc" inputMode="numeric" placeholder="123" autoComplete="cc-csc" maxLength={4} {...field("cvc")}
                          onChange={(e) => { clear(); setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) }); }} />
                      </div>
                    </div>
                    <div className="field" style={{ marginBottom: "4px" }}>
                      <label htmlFor="cardName">Name on card</label>
                      <input type="text" id="cardName" placeholder="Jane Doe" autoComplete="cc-name" {...field("name")}
                        onChange={(e) => { clear(); setCard({ ...card, name: e.target.value }); }} />
                    </div>
                  </div>
                )}
                <MethodRow id="venmo" current={method} onSelect={setMethod}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" fill="#3D95CE" />
                    <path d="M17 7.5c.5 1 .7 1.9.7 3 0 3.5-3 8-5.4 10.5H7.8L6 8.3l4-.4.9 8c1.7-2.8 2.5-5 2.5-6.5 0-.8-.15-1.4-.4-1.9L17 7.5z" fill="#fff" />
                  </svg>
                  Venmo
                </MethodRow>
                <MethodRow id="apple" current={method} onSelect={setMethod}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.05 12.5c0-2.8 2.3-4.15 2.4-4.22-1.3-1.9-3.33-2.16-4.05-2.19-1.72-.17-3.36 1.01-4.23 1.01-.88 0-2.22-.99-3.65-.96-1.88.03-3.6 1.09-4.57 2.77-1.95 3.38-.5 8.38 1.4 11.12.93 1.34 2.03 2.85 3.48 2.8 1.4-.06 1.93-.9 3.62-.9 1.69 0 2.17.9 3.65.88 1.5-.03 2.46-1.37 3.38-2.72 1.06-1.56 1.5-3.07 1.52-3.15-.03-.01-2.92-1.12-2.95-4.44z" />
                    <path d="M14.87 4.35c.77-.94 1.3-2.24 1.15-3.53-1.12.04-2.47.75-3.27 1.68-.71.82-1.34 2.15-1.17 3.4 1.24.1 2.5-.62 3.29-1.55z" />
                  </svg>
                  Apple Pay
                </MethodRow>
                <MethodRow id="google" current={method} onSelect={setMethod}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M21.6 12.23c0-.77-.07-1.5-.19-2.23H12v4.22h5.4a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.96-4.32 2.96-7.5z" fill="#4285F4" />
                    <path d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.75-5.6-4.12h-3.34v2.6A10 10 0 0 0 12 22z" fill="#34A853" />
                    <path d="M6.4 13.92a6 6 0 0 1 0-3.84v-2.6H3.06a10 10 0 0 0 0 9.04l3.34-2.6z" fill="#FBBC05" />
                    <path d="M12 6.02c1.47 0 2.8.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.48l3.34 2.6c.8-2.37 3-4.06 5.6-4.06z" fill="#EA4335" />
                  </svg>
                  Google Pay
                </MethodRow>
                {method !== "card" && <p className="redirect-note">{methodCopy[method].redirect}</p>}
              </div>

              <div className="certify-row">
                <input type="checkbox" id="certifyCheck" checked={certify} onChange={(e) => { clear(); setCertify(e.target.checked); }} />
                <label htmlFor="certifyCheck">
                  {subscription ? (
                    <>I certify I am at least 18 and agree to Daali&apos;s <Link href="/user-agreement">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>, and to Automatic Renewal at the same rate until I cancel.</>
                  ) : (
                    <>I certify I am at least 18 years of age and agree to Daali&apos;s <Link href="/user-agreement">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</>
                  )}
                </label>
              </div>
              <p className="payment-disclosure">
                {subscription ? (
                  <>You will be charged $4.95 today and $4.95 every 30 days thereafter until you cancel. You may cancel anytime by emailing <a href="mailto:support@daali.com">support@daali.com</a> or visiting your <Link href="/members/my-account">Account page</Link>. </>
                ) : (
                  <>This is a one-time purchase. You will not be enrolled in a subscription or billed again. </>
                )}
                I agree that I will not use this service or any information provided to make decisions about consumer credit, employment, insurance, tenant screening, or any purpose that would require FCRA compliance.
              </p>
              <p className={`field-error${error ? " visible" : ""}`} role="alert">Please check your details and agree to the terms to continue.</p>
              {serverError && <p className="payment-disclosure" role="alert" style={{ color: "#B3261E" }}>{serverError}</p>}
              <button type="submit" className="btn-pay" disabled={busy}>{busy ? "Processing…" : buttonText}</button>
              <p className="checkout-trust-row">
                <LockSm size={12} stroke="currentColor" w={1.6} />
                256-bit encrypted &nbsp;·&nbsp; No hidden fees
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
