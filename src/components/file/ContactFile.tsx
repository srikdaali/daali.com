"use client";

import "@/styles/t/contact-file.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logProfileViewAction } from "@/app/actions";
import { findByName, formatDate, fullName, location, type Person } from "@/lib/data";
import { canView, useSession } from "@/lib/session";

// ---------- helpers ----------

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function summary(p: Person) {
  const d = {
    firstName: p.firstName,
    city: p.city,
    addressCount: p.addresses.length,
    addressStartYear: p.addresses[p.addresses.length - 1].period.slice(0, 4),
    relativeCount: p.relatives.length,
  };
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: keyof typeof d) => String(d[k]));
  const openings = [
    "{firstName}'s residential and family history point to long-standing, deep ties to the {city} area.",
    "Public records show {firstName} as a longtime {city} resident with a well-documented family network nearby.",
    "{firstName}'s file reflects a consistent, long-term presence in the {city} area, backed by a stable family network.",
  ];
  const addressLines = [
    "{addressCount} known addresses across the metro region date back to {addressStartYear}.",
    "Address history spans {addressCount} locations since {addressStartYear}.",
    "A total of {addressCount} addresses on file trace a consistent regional footprint back to {addressStartYear}.",
  ];
  const relativeLines = [
    "{relativeCount} relatives have been independently cross-referenced through shared surname and address history.",
    "Family ties are reinforced by {relativeCount} connections, matched via overlapping records and shared addresses.",
    "{relativeCount} probable relatives share confirmed signals with {firstName}, strengthening confidence in the family network.",
  ];
  const name = fullName(p);
  return [openings[hash(name + "_open") % 3], addressLines[hash(name + "_addr") % 3], relativeLines[hash(name + "_rel") % 3]]
    .map(fill)
    .join(" ");
}

/** Deterministic stand-in text, so locked values never reach the page. */
function scramble(real: string, seed: string, kind: "digits" | "letters" | "street") {
  let h = hash(seed + real);
  const next = (n: number) => {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    return h % n;
  };
  if (kind === "digits") return real.replace(/\d/g, () => String(next(10)));
  if (kind === "letters") return real.replace(/[a-z]/gi, () => "abcdefghijklmnopqrstuvwxyz"[next(26)]);
  const words = ["Rosewood", "Alder", "Juniper", "Linden", "Hawthorne", "Briar", "Sycamore", "Larkspur"];
  return `${1000 + next(8999)} ${words[next(words.length)]}`;
}

const reportNo = (p: Person) => `DF-2026-${String(hash(p.slug) % 100000).padStart(5, "0")}`;
const startYear = (p: Person) => Number(p.addresses[p.addresses.length - 1].period.slice(0, 4));

// ---------- icons ----------

const LockIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const CopyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5 15V6a2 2 0 0 1 2-2h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const PhoneIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);
const MailIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`qa${done ? " done" : ""}`}
      aria-label={label}
      onClick={() => {
        const ok = () => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, ok);
        else ok();
      }}
    >
      <CopyIcon />
    </button>
  );
}

function MoreRow({ n, what, cols, href }: { n: number; what: string; cols: number; href: string }) {
  return n > 0 ? (
    <tr className="more">
      <td colSpan={cols}>
        <Link className="mrow" href={href}>
          <span>
            <LockIcon size={14} /> +{n} more {what}
          </span>
          <b>Unlock</b>
        </Link>
      </td>
    </tr>
  ) : null;
}

function Blur({ children, title, href }: { children: string; title: string; href: string }) {
  return (
    <Link className="bl" href={href} title={title}>
      {children}
    </Link>
  );
}

function LockBtn({ href }: { href: string }) {
  return (
    <Link className="lockbtn" href={href} aria-label="Unlock this contact info">
      <LockIcon />
    </Link>
  );
}

// ---------- component ----------

const SHOWN = 2; // rows of each section visible in the preview edition

let lastViewed = "";

export function ContactFile({ person: p }: { person: Person }) {
  const session = useSession();
  const router = useRouter();
  const unlocked = canView(session, p.slug);
  const locked = !unlocked;
  const pay = `/checkout?person=${encodeURIComponent(p.slug)}`;
  const [cue, setCue] = useState(true);
  const [shared, setShared] = useState(false);
  const [stickShown, setStickShown] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const nameRow = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    if (lastViewed === p.slug) return;
    lastViewed = p.slug;
    logProfileViewAction(p.slug, document.referrer).catch(() => {});
  }, [p.slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only date, avoids a hydration mismatch
    setToday(formatDate(new Date().toISOString().slice(0, 10)));
    const ids = ["summary", "phones", "emails", "addresses", "relatives"];
    const onScroll = () => {
      const shown = (nameRow.current?.getBoundingClientRect().bottom ?? 1) < 0;
      setStickShown(shown);
      let cur: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 110) cur = id;
      }
      setCurrent(shown ? cur : null);
    };
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const phones = locked ? p.phones.slice(0, SHOWN) : p.phones;
  const emails = locked ? p.emails.slice(0, SHOWN) : p.emails;
  const addresses = locked ? p.addresses.slice(0, SHOWN) : p.addresses;
  const relatives = locked ? p.relatives.slice(0, SHOWN) : p.relatives;
  const total = p.phones.length + p.emails.length + p.addresses.length + p.relatives.length;
  const shownCount = phones.length + emails.length + addresses.length + relatives.length;
  const verified = [...p.phones, ...p.emails].filter((x) => x.status === "verified").length;
  const hidden = {
    phones: p.phones.length - phones.length,
    emails: p.emails.length - emails.length,
    addresses: p.addresses.length - addresses.length,
    relatives: p.relatives.length - relatives.length,
  };
  const preparedFor = session.loggedIn && session.firstName ? `${session.firstName} ${session.lastName[0] ?? ""}.`.trim() : "you";
  const firstNameMatch = p.firstName;

  const jump = (
    <>
      {[
        ["summary", "Summary", null],
        ["phones", "Phones", p.phones.length],
        ["emails", "Emails", p.emails.length],
        ["addresses", "Addresses", p.addresses.length],
        ["relatives", "Relatives", p.relatives.length],
      ].map(([id, label, n]) => (
        <a key={id as string} href={`#${id}`} className={current === id ? "on" : undefined}>
          {label}
          {n !== null && <sup>{n}</sup>}
        </a>
      ))}
    </>
  );

  const addsList = [
    hidden.phones && `${hidden.phones} phone${hidden.phones > 1 ? "s" : ""}`,
    hidden.emails && `${hidden.emails} email${hidden.emails > 1 ? "s" : ""}`,
    hidden.addresses && `${hidden.addresses} address${hidden.addresses > 1 ? "es" : ""} back to ${startYear(p)}`,
    hidden.relatives && `${hidden.relatives} relative${hidden.relatives > 1 ? "s" : ""}`,
  ].filter(Boolean) as string[];
  const adds = addsList.length > 1 ? `${addsList.slice(0, -1).join(", ")} and ${addsList.at(-1)}` : addsList[0];


  // Figure 1: dots for each known address, current one in accent.
  const dotXs = [110, 240, 330, 470, 560, 640, 60];
  const dotYs = [38, 30, 62, 46, 40, 58, 50];
  const n = p.addresses.length;

  return (
    <div className={`pg-contact-file ${locked ? "is-free" : "is-paid"}`}>
      <div className={`stick${stickShown ? " show" : ""}`}>
        <div className="in">
          <div className="nm">
            {fullName(p)}
            <small>
              <i></i>Identity confirmed
            </small>
          </div>
          <div className="rt">
            <div className="lk">{jump}</div>
            {unlocked && (
              <a className="btn-accent" href="#" onClick={(e) => { e.preventDefault(); window.print(); }}>
                Download PDF
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="page">
        <div className="util">
          <a
            className="back-link"
            href={`/search?firstName=${encodeURIComponent(p.firstName)}&lastName=${encodeURIComponent(p.lastName)}`}
            onClick={(e) => {
              if (window.history.length > 1) {
                e.preventDefault();
                router.back();
              }
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>{" "}
            Back to results
          </a>
          <div className="util-actions">
            {locked ? (
              <>
                <Link className="pill-btn locked hide-m" href={pay}>Download PDF</Link>
                <Link className="btn-accent hide-m" href={pay}>Unlock full file</Link>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="pill-btn hide-m"
                  onClick={() => {
                    const ok = () => {
                      setShared(true);
                      setTimeout(() => setShared(false), 1800);
                    };
                    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).then(ok, ok);
                    else ok();
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M8.6 10.5L15.4 6.5M8.6 13.5L15.4 17.5" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                  <span>{shared ? "Copied!" : "Share"}</span>
                </button>
                <button type="button" className="pill-btn hide-m" onClick={() => window.print()}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 9V3H18V9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <rect x="4" y="9" width="16" height="8" rx="1" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M6 14H18V21H6V14Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                  Print
                </button>
                <a className="btn-accent" href="#" onClick={(e) => { e.preventDefault(); window.print(); }}>
                  Download PDF
                </a>
              </>
            )}
          </div>
        </div>

        <div className="sheet">
          {unlocked && cue && (
            <div className="cue">
              <span>
                <b>Your file is unlocked.</b> Everything on file for {fullName(p)} is shown below.
              </span>
              <button type="button" className="cue-x" aria-label="Dismiss" onClick={() => setCue(false)}>
                &times;
              </button>
            </div>
          )}
          <div className="mast">
            <div className="l">
              <b>Contact file</b>
              {locked ? <span>Preview edition</span> : <span className="hide-m">Report No. {reportNo(p)}</span>}
            </div>
            <div className="r">
              <span className="hide-m">Prepared for {preparedFor}</span>
              <span>{today}</span>
            </div>
          </div>

          <div className="name-row" ref={nameRow}>
            <div>
              <h1>{fullName(p)}</h1>
              <div className="meta">
                Age {p.age} &nbsp;·&nbsp; {location(p)}
                <span className="upd">
                  <span className="dd"> &nbsp;·&nbsp; </span>Records updated {formatDate(p.recordsUpdated)}
                </span>
              </div>
              {p.aka.length > 0 && <div className="aka">Also known as {p.aka.join(", ")}</div>}
            </div>
            <div>
              <span className="id-pill">
                <i></i>Identity confirmed
              </span>
            </div>
          </div>

          <div className="jump">
            <span className="lab">Jump to</span>
            {jump}
          </div>

          <div className="sec sum-top" id="summary" style={{ marginTop: "34px" }}>
            <div className="sum-wrap">
              <div className="sum-main">
                <div className="sec-head">
                  <h2><em>01</em>Summary</h2>
                </div>
                <div className="sum-text">{summary(p)}</div>
              </div>
              <div className="kf">
                <div className="kf-lab">Key findings</div>
                <div className="kf-row">
                  <div className="kf-cell"><div className="kf-val">Confirmed</div><div className="kf-sub">Identity</div></div>
                  <div className="kf-cell"><div className="kf-val">{total}</div><div className="kf-sub">Data points</div></div>
                </div>
                <div className="kf-row">
                  <div className="kf-cell"><div className="kf-val">{2026 - startYear(p)} yrs</div><div className="kf-sub">Address history</div></div>
                  <div className="kf-cell"><div className="kf-val">{verified}</div><div className="kf-sub">Verified items</div></div>
                </div>
                <div className="bg">
                  <span className="t">02 &nbsp;Background</span>
                  <b>{p.school.name}</b>
                  {p.school.city}, {p.school.state} · Class of {p.school.year}
                </div>
              </div>
            </div>
          </div>

          {locked && (
            <div className="unlock">
              <div className="tx">
                <b>{shownCount} of {total} data points shown.</b> Unlocking {firstNameMatch}&apos;s file adds <b>{adds}</b>, plus full numbers,
                street addresses and last names.
                <div className="meter">
                  {Array.from({ length: total }, (_, i) => (
                    <i key={i} className={i >= shownCount ? "lk" : undefined}></i>
                  ))}
                </div>
              </div>
              <div className="ctacol">
                <Link className="btn-accent" href={pay}>Unlock {firstNameMatch}&apos;s full file</Link>
                <div className="fine">
                  Instant access &middot; from $4.95
                  <br />
                  Secure checkout &middot; cancel anytime
                </div>
              </div>
            </div>
          )}

          <div className="sec" id="phones">
            <div className="sec-head">
              <h2><em>03</em>Phone numbers</h2>
              <span className="count">{p.phones.length} on file</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th style={{ width: "27%" }}>Number</th>
                  <th style={{ width: "13%" }}>Type</th>
                  <th style={{ width: "15%" }}>Carrier</th>
                  <th style={{ width: "18%" }}>Status</th>
                  <th>Last seen</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {phones.map((ph, i) => {
                  const area = ph.number.slice(0, 5);
                  return (
                    <tr key={ph.number} className={`${i === 0 ? "first " : ""}act`}>
                      <td className="k mono">
                        {locked ? (
                          <>
                            {area} <Blur href={pay} title="Unlock to see the full number">{scramble(ph.number.slice(6), p.slug, "digits")}</Blur>
                          </>
                        ) : (
                          ph.number
                        )}
                      </td>
                      <td className="m first">{ph.type}</td>
                      <td className="m">{ph.carrier}</td>
                      <td className={`s${ph.status ? "" : " empty"}`}>
                        {ph.status === "verified" ? <span className="ver">Verified</span> : ph.status === "new" ? <span className="tag">NEW</span> : <span className="dash">&mdash;</span>}
                      </td>
                      <td className="m"><span className="ls">Last seen </span>{ph.lastSeen}</td>
                      <td className="a">
                        {locked ? (
                          <LockBtn href={pay} />
                        ) : (
                          <>
                            <CopyButton text={ph.number} label="Copy number" />
                            <a className="qa" href={`tel:+1${ph.number.replace(/\D/g, "")}`} aria-label="Call"><PhoneIcon /></a>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {locked && <MoreRow href={pay} n={hidden.phones} what={hidden.phones > 1 ? "phone numbers" : "phone number"} cols={6} />}
              </tbody>
            </table>
          </div>

          <div className="sec" id="emails">
            <div className="sec-head">
              <h2><em>04</em>Email addresses</h2>
              <span className="count">{p.emails.length} on file</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Address</th>
                  <th style={{ width: "14%" }}>Type</th>
                  <th style={{ width: "18%" }}>Status</th>
                  <th>Last seen</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {emails.map((em, i) => {
                  const [local, domain] = em.address.split("@");
                  return (
                    <tr key={em.address} className={`${i === 0 ? "first " : ""}act`}>
                      <td className="k mono">
                        {locked ? (
                          <>
                            {local[0]}
                            <Blur href={pay} title="Unlock to see the full email address">{scramble(local.slice(1), p.slug, "letters")}</Blur>@{domain}
                          </>
                        ) : (
                          em.address
                        )}
                      </td>
                      <td className="m first">{em.type}</td>
                      <td className={`s${em.status ? "" : " empty"}`}>
                        {em.status ? <span className="ver">Verified</span> : <span className="dash">&mdash;</span>}
                      </td>
                      <td className="m"><span className="ls">Last seen </span>{em.lastSeen}</td>
                      <td className="a">
                        {locked ? (
                          <LockBtn href={pay} />
                        ) : (
                          <>
                            <CopyButton text={em.address} label="Copy email address" />
                            <a className="qa" href={`mailto:${em.address}`} aria-label="Email"><MailIcon /></a>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {locked && <MoreRow href={pay} n={hidden.emails} what={hidden.emails > 1 ? "email addresses" : "email address"} cols={5} />}
              </tbody>
            </table>
          </div>

          <div className="sec" id="addresses">
            <div className="sec-head">
              <h2><em>05</em>Addresses</h2>
              <span className="count">{p.addresses.length} on file</span>
            </div>
            <div className="fig">
              <svg viewBox="0 0 712 96" preserveAspectRatio="none" height="96" aria-hidden="true">
                <g stroke="#D9CFB8" strokeWidth="1">
                  <path d="M0 30L712 22M0 66L712 74M100 0L112 96M260 0L250 96M430 0L440 96M600 0L612 96" />
                </g>
                <g fill="#8AA68C">
                  {Array.from({ length: n - 1 }, (_, i) => (
                    <circle key={i} cx={dotXs[i % dotXs.length]} cy={dotYs[i % dotYs.length]} r="5" />
                  ))}
                </g>
                <circle cx={dotXs[(n - 1) % dotXs.length]} cy={dotYs[(n - 1) % dotYs.length]} r="6" fill="#E01F87" />
              </svg>
            </div>
            <div className="cap">
              Fig. 1 &nbsp;·&nbsp; Known addresses, {p.city} area
              {locked && <> &nbsp;·&nbsp; street-level detail unlocks with the full file</>}
            </div>
            <table>
              <thead>
                <tr>
                  <th style={{ width: "18%" }}>Period</th>
                  <th>Address</th>
                  <th style={{ width: "15%" }}>Type</th>
                  <th style={{ width: "12%" }}></th>
                </tr>
              </thead>
              <tbody>
                {addresses.map((a, i) => (
                  <tr key={a.street + a.period} className={i === 0 ? "first" : undefined}>
                    <td className="m first">{a.period}</td>
                    <td className="k">
                      {locked ? (
                        <>
                          <Blur href={pay} title="Unlock to see the full street address">{scramble(a.street, p.slug, "street")}</Blur>, {a.city}, {a.state}{" "}
                          <Blur href={pay} title="Unlock to see the full ZIP code">{scramble(a.zip, p.slug, "digits")}</Blur>
                        </>
                      ) : (
                        `${a.street}, ${a.city}, ${a.state} ${a.zip}`
                      )}
                    </td>
                    <td className="m">{a.type}</td>
                    <td className={`s${a.current ? "" : " empty"}`} style={{ textAlign: "right" }}>
                      {a.current && <span className="cur">CURRENT</span>}
                    </td>
                  </tr>
                ))}
                {locked && (
                  <MoreRow href={pay} n={hidden.addresses} what={`${hidden.addresses > 1 ? "addresses" : "address"}, back to ${startYear(p)}`} cols={4} />
                )}
              </tbody>
            </table>
          </div>

          <div className="sec" id="relatives">
            <div className="sec-head">
              <h2><em>06</em>Relatives &amp; associates</h2>
              <span className="count">{p.relatives.length} on file</span>
            </div>
            <div className="fig">
              <svg viewBox="0 0 712 110" preserveAspectRatio="xMidYMid meet" height="110" aria-hidden="true">
                {(() => {
                  const nodes = [[420, 28], [450, 56], [420, 86], [480, 20], [490, 92]].slice(0, p.relatives.length);
                  return (
                    <>
                      <g stroke="#C9C0AA" strokeWidth="1.2">
                        <path d={nodes.map(([x, y]) => `M240 55L${x} ${y}`).join("")} />
                      </g>
                      <circle cx="240" cy="55" r="17" fill="#E01F87" />
                      <text x="240" y="60" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="serif">{p.firstName[0]}</text>
                      <g fill="#8AA68C">
                        {nodes.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="14" />)}
                      </g>
                      <g fill="#fff" fontSize="12" fontWeight="700" fontFamily="serif" textAnchor="middle">
                        {nodes.map(([x, y], i) => <text key={i} x={x} y={y + 4}>{p.relatives[i].name[0]}</text>)}
                      </g>
                    </>
                  );
                })()}
              </svg>
            </div>
            <div className="cap">Fig. 2 &nbsp;·&nbsp; Relationship network</div>
            <table>
              <thead>
                <tr>
                  <th style={{ width: "24%" }}>Name</th>
                  <th style={{ width: "9%" }}>Age</th>
                  <th style={{ width: "13%" }}>Match</th>
                  <th>Basis</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {relatives.map((r, i) => {
                  const [f, ...rest] = r.name.split(" ");
                  const match = findByName(r.name);
                  const href = match
                    ? `/people/${match.slug}`
                    : `/search?firstName=${encodeURIComponent(f)}&lastName=${encodeURIComponent(rest.join(" "))}`;
                  return (
                    <tr key={r.name} className={i === 0 ? "first" : undefined}>
                      <td className="k">
                        {locked ? (
                          <>
                            <b>{f}</b> <Blur href={pay} title="Unlock to see the full last name">{scramble(rest.join(" "), p.slug, "letters")}</Blur>
                          </>
                        ) : (
                          <b>{r.name}</b>
                        )}
                      </td>
                      <td className="m first">{r.ageBand}</td>
                      <td className={`m${r.match === "Possible" ? " dim" : ""}`}>{r.match}</td>
                      <td className="basis">{r.basis}</td>
                      <td className={`a${locked ? "" : " link"}`}>
                        {locked ? <LockBtn href={pay} /> : <Link className="vf" href={href}>View file &rarr;</Link>}
                      </td>
                    </tr>
                  );
                })}
                {locked && <MoreRow href={pay} n={hidden.relatives} what={hidden.relatives > 1 ? "relatives or associates" : "relative or associate"} cols={5} />}
              </tbody>
            </table>
          </div>

          <div className="foot">
            <div>
              <div className="t">Sources</div>Public records, licensed data providers, and publicly available information.
            </div>
            <div>
              <div className="t">Method</div>Records are matched on name, age, and location history, then cross-referenced across sources. Matches are
              probabilistic and may be incomplete or out of date.
            </div>
            <div>
              <div className="t">Permitted use</div>This is not a consumer report. Do not use it to decide eligibility for credit, employment, insurance,
              housing, or any purpose regulated by consumer reporting law.
            </div>
          </div>
          <div className="endrow">
            <span>Report No. {reportNo(p)}</span>
            <span>{locked ? <>Preview &middot; {today}</> : <>Generated {today}</>}</span>
            <span>{locked ? "Full file available" : "End of file"}</span>
          </div>
        </div>
      </div>

      {locked && (
        <div className="bar">
          <div className="bar-in">
            <div className="row1">
              <div className="lk2">
                <LockIcon /> Rest of file locked
              </div>
              <div className="cts">
                <b>{p.phones.length}</b> phones
                <span><b>{p.emails.length}</b> emails</span>
                <span>
                  <b>{p.addresses.length}</b> <span className="mlong" style={{ marginLeft: 0 }}>addresses</span>
                  <span className="mshort" style={{ marginLeft: 0 }}>addr.</span>
                </span>
                <span>
                  <b>{p.relatives.length}</b> <span className="mlong" style={{ marginLeft: 0 }}>relatives</span>
                  <span className="mshort" style={{ marginLeft: 0 }}>rel.</span>
                </span>
              </div>
            </div>
            <div className="cta">
              <Link className="btn-accent" href={pay}>Unlock {firstNameMatch}&apos;s full file</Link>
              <div className="bf">Instant access &middot; from $4.95 &middot; cancel anytime</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
