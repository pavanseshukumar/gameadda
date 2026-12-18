"use client";

import { useState } from "react";
import { GameShell } from "@/components/game/GameShell";
import { TeamBadge } from "@/components/game/TeamBadge";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, PHASES, ticketPath } from "@/lib/games/housie/engine";
import { makeTicket } from "@/lib/games/housie/tickets";
import { Ticket } from "./Ticket";

/**
 * Hand out the tickets: each player's tickets, with a link to open them on their
 * own phone. Before the game it ends in "Start calling"; mid-game (`onClose`) it's
 * a look-up and goes back to the caller.
 */
export function TicketsScreen({ state, dispatch, onClose }) {
  const [copied, setCopied] = useState(null);
  const midGame = state.phase === PHASES.CALLING;

  const share = async (team) => {
    const url = `${window.location.origin}${ticketPath(state, team)}`;
    const text = `${team.name}, your Housie ticket${team.tickets.length > 1 ? "s" : ""}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Housie ticket", text, url });
        return;
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(team.id);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  return (
    <GameShell teamColor="#7c2d12">
      <section className="relative pt-4 sm:pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-subtle">{midGame ? "Tickets" : "Before we start"}</p>
        <h1 className="mt-2 font-display text-[clamp(2rem,7vw,3.25rem)] font-extrabold leading-none tracking-tight">Hand out the tickets</h1>
        <p className="mt-3 max-w-xl text-muted">
          Send each player their link to open the ticket on their own phone and tap numbers off as they&rsquo;re called. No phone? Copy the
          ticket onto paper.
        </p>
      </section>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {state.teams.map((team) => (
          <li key={team.id} className="card rounded-[1.5rem] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <TeamBadge color={team.color}>{team.name.slice(0, 1).toUpperCase()}</TeamBadge>
                <p className="truncate font-display text-lg font-bold">{team.name}</p>
              </div>
              <button type="button" className="btn btn-secondary h-10 shrink-0 px-4 text-sm" onClick={() => share(team)}>
                {copied === team.id ? "Link copied" : "Send link"}
              </button>
            </div>
            <div className="mt-3 grid gap-3">
              {team.tickets.map((no) => (
                <Ticket key={no} ticket={makeTicket(state.seed, no)} ticketNo={no} compact />
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        {midGame ? (
          <button type="button" autoFocus className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg" onClick={onClose}>
            Back to calling <ArrowRightIcon size={20} />
          </button>
        ) : (
          <button
            type="button"
            autoFocus
            className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg"
            onClick={() => dispatch({ type: ACTIONS.BEGIN })}
          >
            Everyone has a ticket. Start calling <ArrowRightIcon size={20} />
          </button>
        )}
      </div>
    </GameShell>
  );
}
