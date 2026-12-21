"use client";

import { useCallback, useEffect, useState } from "react";

/** Seconds left before "resend" is allowed again. Starts running on mount. */
export function useCooldown(seconds = 30) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const restart = useCallback(() => setLeft(seconds), [seconds]);
  return [left, restart] as const;
}
