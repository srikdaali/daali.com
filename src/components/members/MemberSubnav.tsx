"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/members", label: "Dashboard" },
  { href: "/members/find-people", label: "Find people" },
  { href: "/members/activity/wsfy", label: "Who's searching for you" },
  { href: "/members/my-account", label: "Manage membership" },
] as const;

export function MemberSubnav() {
  const path = usePathname();
  return (
    <nav className="dl-subnav" aria-label="Member area">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
