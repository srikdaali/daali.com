"use client";

// Client-side copy of the signed-in state. When the database is connected
// (DATABASE_URL set on the server) <SessionSync> fills it from the session cookie
// and the server is the source of truth. Without a database it falls back to a
// demo session kept only in this browser.
import { useSyncExternalStore } from "react";

export type Session = {
  loggedIn: boolean;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  plan: "none" | "unlimited";
  unlocked: string[]; // person slugs bought one at a time
  recent: { first: string; last: string; location: string; at: number }[];
};

const KEY = "daali-demo-session";
const EMPTY: Session = { loggedIn: false, firstName: "", lastName: "", email: "", phone: "", plan: "none", unlocked: [], recent: [] };

let cache: Session | null = null;
let raw: string | null = null;
const listeners = new Set<() => void>();

function read(): Session {
  if (typeof window === "undefined") return EMPTY;
  const r = window.localStorage.getItem(KEY);
  if (r !== raw || !cache) {
    raw = r;
    try {
      cache = r ? { ...EMPTY, ...JSON.parse(r) } : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache!;
}

export function updateSession(patch: Partial<Session> | ((s: Session) => Partial<Session>)) {
  const cur = read();
  const next = { ...cur, ...(typeof patch === "function" ? patch(cur) : patch) };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function replaceSession(next: Session) {
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

/** True for a moment after sign-out so the member-area guard doesn't redirect to /login. */
export let signingOut = false;

export function signOut() {
  signingOut = true;
  setTimeout(() => (signingOut = false), 1500);
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

// ---- whether the server has a database, learned once per page load ----
type ServerState = { synced: boolean; db: boolean };
let server: ServerState = { synced: false, db: false };
const SERVER_INITIAL: ServerState = { synced: false, db: false };
const serverListeners = new Set<() => void>();

export function setServerState(next: ServerState) {
  server = next;
  serverListeners.forEach((l) => l());
}

export function useServerState() {
  return useSyncExternalStore(
    (cb) => {
      serverListeners.add(cb);
      return () => serverListeners.delete(cb);
    },
    () => server,
    () => SERVER_INITIAL,
  );
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSession() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const initials = (s: Session) =>
  ((s.firstName[0] ?? "") + (s.lastName[0] ?? "")).toUpperCase() || (s.email[0] ?? "D").toUpperCase();

export function canView(s: Session, slug: string) {
  return s.plan === "unlimited" || s.unlocked.includes(slug);
}

export function rememberSearch(q: { first: string; last: string; location: string }) {
  if (!q.first && !q.last) return;
  updateSession((s) => ({
    recent: [{ ...q, at: Date.now() }, ...s.recent.filter((r) => !(r.first === q.first && r.last === q.last && r.location === q.location))].slice(0, 10),
  }));
}

export function timeAgo(at: number) {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "Yesterday" : `${d} days ago`;
}
