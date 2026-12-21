"use client";

import "@/styles/t/search.css";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { logSearchAction } from "@/app/actions";
import { detailCount, findByName, fullName, location, searchPeople, stateName, type Person } from "@/lib/data";

const MIN = 18;
const MAX = 100;
const PER_PAGE = 10;

const plural = (n: number, one: string, many: string) => (
  <span>
    <strong>{n}</strong> {n === 1 ? one : many}
  </span>
);

function ResultCard({ p }: { p: Person }) {
  const current = p.addresses[0];
  return (
    <div className="result-card">
      <div className="result-main">
        <div className="result-name-row">
          <Link href={`/people/${p.slug}`} className="result-name">{fullName(p)}</Link>
          <span className="result-age">Age {p.age}</span>
        </div>
        <p className="result-location">{location(p)}</p>
        <p className="result-field">
          <span className="field-label">Lived in</span>
          {current.street}, {current.city}, {current.state} {current.zip}
        </p>
        {p.relatives.length > 0 && (
          <p className="result-field">
            <span className="field-label">Related to</span>
            {p.relatives.map((r, i) => {
              const match = findByName(r.name);
              const [f, ...l] = r.name.split(" ");
              const href = match ? `/people/${match.slug}` : `/search?firstName=${encodeURIComponent(f)}&lastName=${encodeURIComponent(l.join(" "))}`;
              return (
                <span key={r.name}>
                  {i > 0 && ", "}
                  <Link href={href}>{r.name}</Link>
                </span>
              );
            })}
          </p>
        )}
        {p.aka.length > 0 && (
          <p className="result-field">
            <span className="field-label">Also known as</span>
            {p.aka.join(", ")}
          </p>
        )}
        <div className="details-include">
          {plural(p.phones.length, "Phone", "Phones")}
          {plural(p.addresses.length, "Address", "Addresses")}
          {plural(p.emails.length, "Email", "Emails")}
          {plural(p.backgroundReports, "Background report", "Background reports")}
          {plural(p.personalDetails, "Personal detail", "Personal details")}
        </div>
      </div>
      <Link href={`/people/${p.slug}`} className="btn-view">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
          <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        View {detailCount(p)} details
      </Link>
    </div>
  );
}

const Chevron = ({ className = "chevron", size = 14 }: { className?: string; size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Guards against logging the same search twice (React dev mode runs effects twice).
let lastLogged = "";

export function SearchResults() {
  const params = useSearchParams();
  const router = useRouter();
  const first = params.get("firstName") ?? "";
  const last = params.get("lastName") ?? "";
  const loc = params.get("location") ?? "";
  const state = params.get("state") ?? "";
  const ageMin = params.get("ageMin") ? Number(params.get("ageMin")) : null;
  const ageMax = params.get("ageMax") ? Number(params.get("ageMax")) : null;
  const page = Math.max(1, Number(params.get("page") ?? 1));

  // Matches before the location filter drive the state counts in the sidebar.
  const nameMatches = useMemo(
    () => searchPeople({ firstName: first, lastName: last, ageMin: ageMin ?? undefined, ageMax: ageMax ?? undefined }),
    [first, last, ageMin, ageMax],
  );
  const results = useMemo(
    () => searchPeople({ firstName: first, lastName: last, location: loc, state: state || undefined, ageMin: ageMin ?? undefined, ageMax: ageMax ?? undefined }),
    [first, last, loc, state, ageMin, ageMax],
  );
  useEffect(() => {
    const key = JSON.stringify([first, last, loc, state, ageMin, ageMax]);
    if (key === lastLogged || (!first && !last)) return;
    lastLogged = key;
    logSearchAction({
      firstName: first,
      lastName: last,
      location: loc || (state ? stateName(state) : ""),
      ageMin: ageMin ?? undefined,
      ageMax: ageMax ?? undefined,
      resultSlugs: results.map((p) => p.slug),
    }).catch(() => {});
  }, [first, last, loc, state, ageMin, ageMax, results]);

  const stateCounts = useMemo(() => {
    const m = new Map<string, number>();
    nameMatches.forEach((p) => m.set(p.state, (m.get(p.state) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [nameMatches]);

  const [openSections, setOpenSections] = useState({ location: true, age: true });
  const [sheet, setSheet] = useState<null | "location" | "age">(null);
  const [showAllStates, setShowAllStates] = useState(false);
  const [locInput, setLocInput] = useState("");
  const [minV, setMinV] = useState(ageMin ?? MIN);
  const [maxV, setMaxV] = useState(ageMax ?? MAX);
  const [minText, setMinText] = useState(String(ageMin ?? MIN));
  const [maxText, setMaxText] = useState(ageMax ? String(ageMax) : "100+");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read viewport once after hydration
    if (window.innerWidth <= 900) setOpenSections({ location: false, age: true });
  }, []);
  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheet]);

  const setRange = (lo: number, hi: number) => {
    const a = Math.max(MIN, Math.min(lo, hi));
    const b = Math.min(MAX, Math.max(hi, a));
    setMinV(a);
    setMaxV(b);
    setMinText(String(a));
    setMaxText(b >= MAX ? "100+" : String(b));
  };

  const go = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in patch)) next.delete("page");
    router.push(`/search?${next}`);
    setSheet(null);
  };

  const namePart = `${first} ${last}`.trim() || "all people";
  const place = state ? stateName(state) : loc;
  const pages = Math.ceil(results.length / PER_PAGE);
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const visibleStates = showAllStates ? stateCounts : stateCounts.slice(0, 5);
  const minPct = ((minV - MIN) / (MAX - MIN)) * 100;
  const maxPct = ((maxV - MIN) / (MAX - MIN)) * 100;
  const ageLabel = ageMin || ageMax ? `Age ${ageMin ?? MIN}–${ageMax ?? "100+"}` : "Age";

  return (
    <div className="pg-search-results">
      <div className="page-wrap">
        <div className="mobile-filter-chips">
          <button type="button" className={`filter-chip${place ? " has-value" : ""}`} onClick={() => setSheet("location")}>
            <span>{place || "Location"}</span>
            <Chevron size={12} className="" />
          </button>
          <button type="button" className={`filter-chip${ageMin || ageMax ? " has-value" : ""}`} onClick={() => setSheet("age")}>
            <span>{ageLabel}</span>
            <Chevron size={12} className="" />
          </button>
        </div>

        <div className={`sheet-backdrop${sheet ? " visible" : ""}`} onClick={() => setSheet(null)} />

        <div className="results-banner">
          <strong>{results.length.toLocaleString()}</strong> result{results.length === 1 ? "" : "s"} for {namePart}
          {place ? ` in ${place}` : ""}
        </div>

        <div className="page-row">
          <aside className={`sidebar${sheet ? " sheet-open" : ""}`} aria-label="Filters">
            <div className="sheet-header">
              <span className="sheet-title">{sheet === "age" ? "Age" : sheet === "location" ? "Location" : "Filters"}</span>
              <button type="button" className="sheet-close" aria-label="Close" onClick={() => setSheet(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div
              className={`filter-section${openSections.location || sheet === "location" ? " open" : ""}`}
              style={sheet === "age" ? { display: "none" } : undefined}
            >
              <button className="filter-header" aria-expanded={openSections.location} onClick={() => setOpenSections((s) => ({ ...s, location: !s.location }))}>
                Location
                <Chevron />
              </button>
              <div className="filter-body">
                <div className="mini-map" aria-hidden="true">
                  <svg viewBox="0 0 280 110" preserveAspectRatio="none">
                    <g stroke="rgba(27,35,31,0.1)" strokeWidth="1">
                      <line x1="0" y1="30" x2="280" y2="22" />
                      <line x1="0" y1="70" x2="280" y2="78" />
                      <line x1="60" y1="0" x2="50" y2="110" />
                      <line x1="150" y1="0" x2="160" y2="110" />
                      <line x1="220" y1="0" x2="215" y2="110" />
                    </g>
                  </svg>
                  {[[28, 60, "#E01F87"], [48, 95], [34, 130], [60, 170], [40, 205]].map(([t, l, c], i) => (
                    <svg key={i} width="8" height="8" style={{ position: "absolute", top: `${t}px`, left: `${l}px` }}>
                      <circle cx="4" cy="4" r="4" fill={(c as string) ?? "#8AA68C"} />
                    </svg>
                  ))}
                  <div className="mini-map-expand">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M8 3H3V8M16 3H21V8M21 16V21H16M3 16V21H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                <input
                  type="text"
                  className="location-input"
                  placeholder="Enter a city, state, or zip code"
                  aria-label="City, state, or zip code"
                  value={locInput}
                  onChange={(e) => setLocInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && locInput.trim()) go({ location: locInput.trim(), state: null });
                  }}
                />

                <ul className="state-list">
                  {visibleStates.map(([code, n]) => (
                    <li key={code}>
                      <a
                        href={`?state=${code}`}
                        className={state === code ? "active" : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          go(state === code ? { state: null } : { state: code, location: null });
                        }}
                      >
                        {stateName(code)}
                      </a>
                      <span className="count">{n}</span>
                    </li>
                  ))}
                </ul>
                {!showAllStates && stateCounts.length > 5 && (
                  <a href="#" className="see-all-link" onClick={(e) => { e.preventDefault(); setShowAllStates(true); }}>
                    See all locations
                  </a>
                )}
              </div>
            </div>

            <div
              className={`filter-section${openSections.age || sheet === "age" ? " open" : ""}`}
              style={sheet === "location" ? { display: "none" } : undefined}
            >
              <button className="filter-header" aria-expanded={openSections.age} onClick={() => setOpenSections((s) => ({ ...s, age: !s.age }))}>
                Age
                <Chevron />
              </button>
              <div className="filter-body">
                <div className="age-slider">
                  <div className="age-slider-track"></div>
                  <div className="age-slider-range" style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}></div>
                  <input type="range" min={MIN} max={MAX} value={minV} aria-label="Minimum age" className="age-range age-range-min" onChange={(e) => setRange(Number(e.target.value), maxV)} />
                  <input type="range" min={MIN} max={MAX} value={maxV} aria-label="Maximum age" className="age-range age-range-max" onChange={(e) => setRange(minV, Number(e.target.value))} />
                </div>
                <div className="age-endpoints">
                  <span>18</span>
                  <span>100+</span>
                </div>
                <div className="age-input-row">
                  <div className="age-input-field">
                    <label htmlFor="ageMinInput">Minimum age</label>
                    <input type="text" id="ageMinInput" inputMode="numeric" value={minText} onChange={(e) => setMinText(e.target.value)}
                      onBlur={() => setRange(parseInt(minText, 10) || MIN, maxV)} />
                  </div>
                  <div className="age-input-field">
                    <label htmlFor="ageMaxInput">Maximum age</label>
                    <input type="text" id="ageMaxInput" inputMode="numeric" value={maxText} onChange={(e) => setMaxText(e.target.value)}
                      onBlur={() => setRange(minV, maxText.includes("+") ? MAX : parseInt(maxText, 10) || MAX)} />
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-apply"
                  onClick={() => go({ ageMin: minV > MIN ? String(minV) : null, ageMax: maxV < MAX ? String(maxV) : null })}
                >
                  Apply
                </button>
              </div>
            </div>
          </aside>

          <div className="content-main">
            <div className="result-list">
              {shown.length ? (
                shown.map((p) => <ResultCard key={p.slug} p={p} />)
              ) : (
                <div style={{ padding: "48px 26px", textAlign: "center" }}>
                  <p style={{ fontFamily: "var(--font-fraunces), serif", fontSize: 18, color: "#1B231F", margin: "0 0 8px" }}>No matches found</p>
                  <p style={{ fontSize: 13.5, color: "rgba(27,35,31,0.55)", margin: 0 }}>Try a different name, age range, or location filter.</p>
                </div>
              )}
            </div>

            {pages > 1 && (
              <nav className="pagination" aria-label="Pages">
                <span className="pagination-label">Results</span>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <a
                    key={n}
                    href={`?page=${n}`}
                    className={`page-num${n === page ? " active" : ""}`}
                    aria-current={n === page ? "page" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      go({ page: String(n) });
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    {n}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
