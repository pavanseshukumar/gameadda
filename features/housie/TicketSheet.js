"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { makeTicket } from "@/lib/games/housie/tickets";
import { Ticket } from "./Ticket";

const storageKey = (seed) => `gameadda:housie-dabs:${seed}`;

function readDabs(seed) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey(seed)) ?? "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

/**
 * A player's own tickets, opened from the caller's link. Tap a number to dab it
 * (tap again to undo); dabs are kept on this phone for this game.
 */
export function TicketSheet({ seed, ticketNos, name }) {
  // ticket number → numbers dabbed
  const [dabs, setDabs] = useState({});
  useEffect(() => {
    // Saved dabs live in this browser only, so they're read after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDabs(readDabs(seed));
  }, [seed]);

  const toggle = (no, n) => {
    setDabs((prev) => {
      const list = prev[no] ?? [];
      const next = { ...prev, [no]: list.includes(n) ? list.filter((x) => x !== n) : [...list, n] };
      try {
        window.localStorage.setItem(storageKey(seed), JSON.stringify(next));
      } catch {
        // Private mode: dabs still work, they just aren't kept.
      }
      return next;
    });
  };

  const clear = () => {
    setDabs({});
    try {
      window.localStorage.removeItem(storageKey(seed));
    } catch {
      // ignore
    }
  };

  return (
    <main className="stage mx-auto w-full max-w-xl px-4 pb-12 pt-6 sm:pt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Housie</p>
      <h1 className="mt-2 font-display text-[clamp(2rem,8vw,3rem)] font-extrabold leading-none tracking-tight">
        {name ? `${name}'s ticket${ticketNos.length > 1 ? "s" : ""}` : `Your ticket${ticketNos.length > 1 ? "s" : ""}`}
      </h1>
      <p className="mt-3 text-muted">Tap a number when it&rsquo;s called. Got a prize? Shout it out!</p>

      <div className="mt-6 grid gap-5">
        {ticketNos.map((no) => (
          <Ticket key={no} ticket={makeTicket(seed, no)} ticketNo={no} marks={new Set(dabs[no] ?? [])} onToggle={(n) => toggle(no, n)} />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn btn-secondary h-11 px-5 text-sm" onClick={clear}>
          Clear my dabs
        </button>
        <Link href="/" className="text-sm font-semibold text-muted underline underline-offset-4">
          More games
        </Link>
      </div>
    </main>
  );
}
