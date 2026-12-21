"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signingOut, useServerState, useSession } from "@/lib/session";

/** With a database connected, the member area needs a signed-in account. */
export function MembersGate() {
  const { synced, db } = useServerState();
  const s = useSession();
  const router = useRouter();
  useEffect(() => {
    if (synced && db && !s.loggedIn && !signingOut) router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [synced, db, s.loggedIn, router]);
  return null;
}
