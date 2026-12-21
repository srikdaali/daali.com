import Link from "next/link";
import { Brand } from "./Brand";

const cols = [
  {
    title: "Company",
    links: [
      ["/contact-us", "Contact us"],
      ["/blog", "Blog"],
      ["/help", "FAQs"],
    ],
  },
  {
    title: "Services",
    links: [
      ["/members/activity/wsfy", "See who's searching for you"],
      ["/members/find-people", "Connect with friends & find people"],
      ["/members/my-account", "Manage your membership"],
    ],
  },
  {
    title: "Directories",
    links: [
      ["/people-search", "People search"],
      ["/phone-search", "Phone search"],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="dl-footer">
      <div className="dl-footer-inner">
        <div>
          <Brand tone="dark" size={30} />
          <p className="dl-footer-about">
            <strong style={{ color: "var(--parchment)" }}>About our data.</strong> daali gathers publicly available
            information from third-party sources and organizes it so it is easy to read. Records can be incomplete or
            out of date.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2>{c.title}</h2>
            <ul>
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="dl-footer-legal">
        <p>
          daali is not a consumer reporting agency as defined by the Fair Credit Reporting Act (FCRA). You may not use
          daali or any information from it to make decisions about credit, employment, insurance, housing, or any
          other purpose that would require FCRA compliance.
        </p>
        <nav aria-label="Legal">
          <span>© 2026 daali</span>
          <Link href="/user-agreement">Terms of Service</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/privacyrequest">Do Not Sell My Personal Information</Link>
        </nav>
      </div>
    </footer>
  );
}
