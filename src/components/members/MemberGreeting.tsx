"use client";

import { demoMember } from "@/lib/data";
import { useSession } from "@/lib/session";

export function MemberGreeting() {
  const s = useSession();
  const name = s.loggedIn && s.firstName ? s.firstName : demoMember.firstName;
  return <>Hello, {name}.</>;
}
