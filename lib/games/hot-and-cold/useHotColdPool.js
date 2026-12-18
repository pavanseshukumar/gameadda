"use client";

import { useEffect, useState } from "react";
import { loadFilmBilling, loadHotColdPool, onPoolLoaded } from "./pool";

const RETRIES = 5;
const RETRY_MS = 3000;

/**
 * The Telugu movie pool for a screen (`null` while loading). If the first request
 * fails (a slow Wikidata query, a cold server), it retries a few times, and it
 * picks up the pool as soon as any request succeeds, so the movie search and
 * suggestions don't stay empty while the game itself carries on.
 */
export function useHotColdPool() {
  const [pool, setPool] = useState(null);
  useEffect(() => {
    let alive = true;
    let timer = null;
    let attempt = 0;
    const load = () =>
      loadHotColdPool().then((result) => {
        if (!alive) return;
        setPool((current) => (current?.source === "online" ? current : result));
        if (result.source !== "online" && attempt < RETRIES) {
          attempt += 1;
          timer = setTimeout(load, RETRY_MS * attempt);
        }
      });
    load();
    // Warm up the billing (who leads each film) so the first round doesn't wait for it.
    loadFilmBilling();
    const unsubscribe = onPoolLoaded((result) => {
      if (alive) {
        clearTimeout(timer);
        setPool(result);
      }
    });
    return () => {
      alive = false;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);
  return pool;
}
