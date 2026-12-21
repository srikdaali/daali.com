import Link from "next/link";
import { Logo } from "./Logo";
import { SearchForm } from "./SearchForm";

const nav = [
  { href: "/people-search", label: "People" },
  { href: "/phone-search", label: "Phone lookup" },
  { href: "/blog", label: "Journal" },
  { href: "/help", label: "Help" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-5">
        <Logo />
        <nav className="hidden items-center gap-5 text-sm font-semibold text-ink/75 md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden max-w-md flex-1 lg:block">
          <SearchForm variant="compact" />
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-ink/80 hover:text-ink sm:block">
            Log in
          </Link>
          <Link href="/join" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-ink-soft">
            Join daali
          </Link>
          <details className="relative md:hidden">
            <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full border border-line bg-white" aria-label="Menu">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="card absolute right-0 mt-2 w-60 p-2">
              {[...nav, { href: "/login", label: "Log in" }].map((n) => (
                <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 font-semibold hover:bg-paper">
                  {n.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
