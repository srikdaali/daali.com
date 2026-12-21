"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/members", label: "Dashboard" },
  { href: "/members/find-people", label: "Find people" },
  { href: "/members/activity/wsfy", label: "Who's searching for you" },
  { href: "/members/my-account", label: "My account" },
];

export function MemberNav() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto" aria-label="Member">
      {tabs.map((t) => {
        const active = path === t.href;
        return (
          <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
