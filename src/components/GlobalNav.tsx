"use client";

import "@/styles/t/nav.css";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CITY_LIST, LAST_NAMES, stateName } from "@/lib/data";
import { logoutAction } from "@/app/actions";
import { initials, rememberSearch, signOut, timeAgo, useSession } from "@/lib/session";
import { Brand } from "./Brand";
import { SuggestInput } from "./SuggestInput";

const DEFAULT_RECENT = [
  { first: "Michael", last: "Williams", location: "Los Angeles, CA", meta: "Suggested" },
  { first: "Sarah", last: "Jones", location: "", meta: "Suggested" },
  { first: "David", last: "Chen", location: "", meta: "Suggested" },
];

export function GlobalNav() {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const session = useSession();
  const onSearch = path === "/search";
  const q = {
    first: onSearch ? params.get("firstName") ?? "" : "",
    last: onSearch ? params.get("lastName") ?? "" : "",
    location: onSearch ? params.get("location") ?? "" : "",
    state: onSearch ? params.get("state") ?? "" : "",
  };
  const namePart = `${q.first} ${q.last}`.trim();
  const place = q.state ? stateName(q.state) : q.location;
  const triggerText = namePart ? (place ? `${namePart} · ${place}` : namePart) : "Search by Name";

  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<"none" | "account" | "notif">("none");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [loc, setLoc] = useState("");
  const firstRef = useRef<HTMLInputElement>(null);

  const openOverlay = () => {
    setFirst(q.first);
    setLast(q.last);
    setLoc(q.location);
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => firstRef.current?.select(), 0);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    if (menu === "none") return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".account")) setMenu("none");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [menu]);

  const submit = (f = first, l = last, lc = loc) => {
    const next = new URLSearchParams();
    if (f.trim()) next.set("firstName", f.trim());
    if (l.trim()) next.set("lastName", l.trim());
    if (lc.trim()) next.set("location", lc.trim());
    rememberSearch({ first: f.trim(), last: l.trim(), location: lc.trim() });
    setOpen(false);
    router.push(`/search?${next}`);
  };

  const recent = session.recent.length
    ? session.recent.slice(0, 5).map((r) => ({ ...r, meta: timeAgo(r.at) }))
    : DEFAULT_RECENT;
  const anyValue = !!(first || last || loc);

  return (
    <div className="dl-nav">
      <header className="topbar">
        <Brand />

        <button type="button" className="search-trigger" onClick={openOverlay} aria-haspopup="dialog">
          <svg className="search-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
            <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="search-trigger-text">{triggerText}</span>
          {namePart && (
            <svg className="filter-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6H20M7 12H17M10 18H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>

        {session.loggedIn ? (
          <div className="topbar-right account">
            <button className="icon-btn" aria-label="Notifications" aria-expanded={menu === "notif"} onClick={() => setMenu(menu === "notif" ? "none" : "notif")}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21S18 15 18 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M13.73 21A2 2 0 0 1 10.27 21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <span className="dot"></span>
            </button>
            <button className="avatar-btn" aria-label="Account menu" aria-expanded={menu === "account"} onClick={() => setMenu(menu === "account" ? "none" : "account")}>
              <div className="avatar">{initials(session)}</div>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {menu === "notif" && (
              <div className="notif-menu" role="menu">
                <p className="notif-title">Notifications</p>
                <Link href="/members/activity/wsfy" className="notif-item" onClick={() => setMenu("none")}>
                  Someone in Austin, TX searched your name<span>2 days ago</span>
                </Link>
                <Link href="/members/activity/wsfy" className="notif-item" onClick={() => setMenu("none")}>
                  Your profile was viewed from Denver, CO<span>1 week ago</span>
                </Link>
              </div>
            )}
            {menu === "account" && (
              <div className="account-menu" role="menu">
                <div className="menu-head">
                  <strong>{`${session.firstName} ${session.lastName}`.trim() || "Your account"}</strong>
                  <span>{session.plan === "unlimited" ? "Daali Unlimited" : "Free account"}</span>
                </div>
                {[
                  ["/members", "Dashboard"],
                  ["/members/find-people", "Find people"],
                  ["/members/activity/wsfy", "Who's searching for you"],
                  ["/members/my-account", "Manage membership"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="menu-item" role="menuitem" onClick={() => setMenu("none")}>
                    {label}
                  </Link>
                ))}
                <button
                  type="button"
                  className="menu-item"
                  role="menuitem"
                  onClick={async () => {
                    await logoutAction().catch(() => {});
                    signOut();
                    setMenu("none");
                    router.push("/");
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="auth-actions">
            <Link href="/login" className="login-link">Log in</Link>
            <Link href="/signup" className="signup-link">Sign up</Link>
          </div>
        )}
      </header>

      {open && (
        <div
          className="search-overlay visible"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <button className="overlay-close" aria-label="Close search" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M6 6L18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>

          <div className="overlay-inner">
            <div className="overlay-fields">
              <div className={`overlay-field overlay-field-start${first.trim() ? " has-value" : ""}`}>
                <label htmlFor="overlayFirst">First Name</label>
                <input
                  ref={firstRef}
                  type="text"
                  id="overlayFirst"
                  autoComplete="off"
                  autoFocus
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                />
              </div>
              <div className={`overlay-field${last.trim() ? " has-value" : ""}`}>
                <label htmlFor="overlayLast">Last Name</label>
                <SuggestInput id="overlayLast" value={last} onChange={setLast} onSubmit={() => submit()} options={LAST_NAMES} tag="Past search" />
              </div>
              <div className={`overlay-field overlay-field-location${loc.trim() ? " has-value" : ""}`}>
                <label htmlFor="overlayLocation">Location</label>
                <SuggestInput id="overlayLocation" value={loc} onChange={setLoc} onSubmit={() => submit()} options={CITY_LIST} placeholder="City, state" />
              </div>
              <div className="overlay-field overlay-field-button">
                <button type="button" className="overlay-search-btn" aria-label="Search" onClick={() => submit()}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="3" />
                    <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <button
              type="button"
              className={`clear-all-link${anyValue ? " visible" : ""}`}
              onClick={() => {
                setFirst("");
                setLast("");
                setLoc("");
                firstRef.current?.focus();
              }}
            >
              Clear all
            </button>

            <div className="recent">
              <p className="recent-title">Recent Searches</p>
              <ul className="recent-list">
                {recent.map((r, i) => (
                  <li
                    key={i}
                    className="recent-item"
                    tabIndex={0}
                    onClick={() => {
                      setFirst(r.first);
                      setLast(r.last);
                      setLoc(r.location);
                      setTimeout(() => submit(r.first, r.last, r.location), 450);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && submit(r.first, r.last, r.location)}
                  >
                    <span className="recent-name">{`${r.first} ${r.last}`.trim()}</span>
                    <span className="recent-meta">{r.meta}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Server-rendered placeholder shown while the nav hydrates. */
export function GlobalNavFallback() {
  return (
    <div className="dl-nav">
      <header className="topbar">
        <Brand />
        <Link href="/search" className="search-trigger" style={{ textDecoration: "none" }}>
          <span className="search-trigger-text">Search by Name</span>
        </Link>
        <div className="auth-actions">
          <Link href="/login" className="login-link">Log in</Link>
          <Link href="/signup" className="signup-link">Sign up</Link>
        </div>
      </header>
    </div>
  );
}
