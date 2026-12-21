import Link from "next/link";
import { BrandMark } from "../Brand";

/** Split layout used by every sign-in, sign-up and recovery screen in the templates. */
export function AuthShell({
  scope,
  tagline,
  story,
  children,
}: {
  scope: string;
  tagline: string;
  story: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className={scope}>
      <div className="mobile-topbar">
        <Link href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
          <BrandMark />
          <span className="brand-name">daali</span>
        </Link>
        <p className="mobile-tagline">{tagline}</p>
      </div>
      <div className="panel-story">
        <Link href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
          <BrandMark tone="dark" />
          <span className="brand-name">daali</span>
        </Link>
        {story}
        <p className="footer-note">DAALI&nbsp;&nbsp;·&nbsp;&nbsp;FIND WHO YOU&apos;RE LOOKING FOR</p>
      </div>
      <div className="panel-form">
        <div className="form-wrap">{children}</div>
      </div>
    </main>
  );
}

const pink = { stroke: "#FF4FCB", strokeWidth: 1.6 } as const;
export const SecurityIcons = {
  clock: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" {...pink} />
      <path d="M12 7V12L15 15" {...pink} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  check: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 12L11 14L15 10" {...pink} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="9" {...pink} />
    </svg>
  ),
  lock: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" rx="2" {...pink} />
      <path d="M8 10V7A4 4 0 0 1 16 7V10" {...pink} />
    </svg>
  ),
  shield: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2L4 6V11C4 16 7.5 20.5 12 22C16.5 20.5 20 16 20 11V6L12 2Z" {...pink} strokeLinejoin="round" />
    </svg>
  ),
};

export function SecurityStory({
  eyebrow,
  headline,
  sub,
  items,
}: {
  eyebrow: string;
  headline: React.ReactNode;
  sub: string;
  items: [keyof typeof SecurityIcons, string, string][];
}) {
  return (
    <div className="story-content">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="story-headline">{headline}</h1>
      <p className="story-sub">{sub}</p>
      <ul className="security-list">
        {items.map(([icon, title, text]) => (
          <li key={title} className="security-item">
            <div className="security-icon">{SecurityIcons[icon]}</div>
            <div className="security-text">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const recoveryStory = (
  <SecurityStory
    eyebrow="Account recovery"
    headline={<>Locked out?<br />Let&apos;s fix<br /><em>that.</em></>}
    sub="We'll send a secure link to your email so you can set a new password and get right back to searching."
    items={[
      ["clock", "Link expires fast", "Your reset link expires in 30 minutes and can only be used once."],
      ["check", "Confirms it's really you", "Only someone with access to your inbox can reset the password."],
      ["lock", "Choose something new", "Pick a fresh password you haven't reused on other sites."],
    ]}
  />
);

export const otpStory = (eyebrow: string, channel: "inbox" | "phone") => (
  <SecurityStory
    eyebrow={eyebrow}
    headline={<>One code.<br />No password<br /><em>to remember.</em></>}
    sub="We use one-time codes instead of passwords. Nothing for you to create, forget, or reuse across sites."
    items={[
      ["shield", "Nothing to steal", "This code expires in minutes and only works once. There's no password sitting in a database for a breach to expose."],
      ["check", "Confirms it's really you", `Only someone with access to your ${channel} can complete sign-in, which blocks most automated account takeover attempts.`],
      ["lock", "No reused passwords", "Most account compromises come from passwords reused elsewhere. Skipping one removes that risk entirely."],
    ]}
  />
);

export const BackChevron = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const AlertIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
    <path d="M12 8V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1" fill="currentColor" />
  </svg>
);

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

