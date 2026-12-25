"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { GarageMark } from "./Logo";
import { isMoved, NEW_HOST, newAddress } from "./moved";

const SECONDS = 6;
const never = () => () => {};

/** Covers every page at the old address, says where the site went, and goes there. */
export function MovedScreen() {
  const moved = useSyncExternalStore(never, isMoved, () => false);
  return moved ? <Moved /> : null;
}

function Moved() {
  const [left, setLeft] = useState(SECONDS);

  // In development React clears what the script in <head> set.
  useLayoutEffect(() => document.documentElement.setAttribute("data-moved", ""), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (left > 1) setLeft(left - 1);
      else window.location.replace(newAddress()); // `replace`: Back doesn't return here
    }, 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return (
    <main className="moved hub-banner" style={{ "--opening": `${SECONDS}s` }}>
      <GarageMark opening className="w-36 sm:w-44" />
      <h1 className="mt-6 text-balance font-display text-title font-semibold">We’ve moved to {NEW_HOST}</h1>
      <p className="mt-3 max-w-sm text-balance text-base">GameAdda is now PlayGarage. Same games, new name and address.</p>
      <a href={newAddress()} className="btn btn-primary mt-7 h-12 px-8 text-base">
        Go to {NEW_HOST}
      </a>
      <p className="mt-4 text-sm tabular-nums">Taking you there in {left}…</p>
      <p className="moved-installed mt-8 max-w-sm text-balance text-sm">Using the installed app? Install PlayGarage from the new site, then remove this one.</p>
    </main>
  );
}
