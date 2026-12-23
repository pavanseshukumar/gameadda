"use client";

import { useEffect, useState } from "react";

/** The time, refreshed a few times a second (for countdowns). */
export function useNow(interval = 250) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(t);
  }, [interval]);
  return now;
}
