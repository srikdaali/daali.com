"use client";

import { useEffect } from "react";
import { getSessionAction } from "@/app/actions";
import { replaceSession, setServerState } from "@/lib/session";

/** Loads the signed-in state from the server session cookie once per page load. */
export function SessionSync() {
  useEffect(() => {
    let live = true;
    getSessionAction()
      .then((r) => {
        if (!live) return;
        if (r.db) replaceSession(r.session);
        setServerState({ synced: true, db: r.db });
      })
      .catch(() => live && setServerState({ synced: true, db: false }));
    return () => {
      live = false;
    };
  }, []);
  return null;
}
