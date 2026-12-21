import Link from "next/link";
import { Logo } from "./Logo";

const cols = [
  {
    title: "Explore",
    links: [
      { href: "/people-search", label: "People directory" },
      { href: "/phone-search", label: "Reverse phone lookup" },
      { href: "/members/find-people", label: "Find people & connections" },
      { href: "/members/activity/wsfy", label: "Who's searching for you" },
    ],
  },
  {
    title: "Your account",
    links: [
      { href: "/join", label: "Join daali" },
      { href: "/login", label: "Log in" },
      { href: "/members", label: "Member dashboard" },
      { href: "/members/my-account", label: "Manage membership" },
    ],
  },
  {
    title: "daali",
    links: [
      { href: "/blog", label: "Journal" },
      { href: "/help", label: "Help & FAQs" },
      { href: "/contact-us", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-white/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            daali brings together publicly available records from third-party sources and arranges them so they are
            easy to read. Records can be incomplete or out of date, so double-check anything important.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-marigold">{c.title}</h2>
            <ul className="space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl space-y-4 px-5 py-8 text-xs leading-relaxed text-white/55">
          <p>
            <strong className="text-white/80">Important:</strong> daali is not a consumer reporting agency under the Fair
            Credit Reporting Act (FCRA). You may not use daali, or any information from it, to decide on someone&apos;s
            eligibility for employment, housing, credit, insurance, or any other purpose covered by the FCRA.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {2026} daali</span>
            <Link href="/user-agreement" className="hover:text-white">Terms of Service</Link>
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/privacyrequest" className="hover:text-white">Do Not Sell or Share My Info</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
