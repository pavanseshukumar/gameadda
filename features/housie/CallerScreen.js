"use client";

import { useEffect, useRef, useState } from "react";
import { GameShell } from "@/components/game/GameShell";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { TeamBadge } from "@/components/game/TeamBadge";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, openPrizes, selectLastCall, selectPrizeBoard, selectTeam } from "@/lib/games/housie/engine";
import { MAX_NUMBER, callFor, makeTicket, prizeInfo } from "@/lib/games/housie/tickets";
import { Ticket } from "./Ticket";
import { TicketsScreen } from "./TicketsScreen";
import { useCaller } from "./useCaller";

/** @param {{ state: any, dispatch: Function }} props */
export function CallerScreen({ state, dispatch }) {
  const { pace, voice } = state.settings;
  // Auto-calling starts on a fresh game, and comes back paused after a reload.
  const [playing, setPlaying] = useState(() => pace > 0 && state.called.length === 0);
  const [claim, setClaim] = useState(null); // { prize?, teamId?, seq? } while the claim sheet is open
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [showTickets, setShowTickets] = useState(false);
  const say = useCaller(voice);
  const last = selectLastCall(state);
  const calledSet = new Set(state.called);
  const done = state.called.length >= MAX_NUMBER;
  const busy = Boolean(claim) || confirmEnd || showTickets;
  const event = state.lastEvent;

  const callNext = () => dispatch({ type: ACTIONS.CALL, random: Math.random() });

  // Auto-call on the chosen pace, holding while a sheet is open.
  const seq = event?.seq ?? 0;
  useEffect(() => {
    if (!playing || !pace || busy || done) return;
    const timer = setTimeout(() => dispatch({ type: ACTIONS.CALL, random: Math.random() }), pace * 1000);
    return () => clearTimeout(timer);
  }, [playing, pace, busy, done, seq, dispatch]);

  // Read each new call out (not the one on screen when the page loads).
  const spokenRef = useRef(seq);
  useEffect(() => {
    if (!event || event.seq === spokenRef.current) return;
    spokenRef.current = event.seq;
    if (event.type === "call") say(callFor(event.number).spoken);
    else if (event.type === "won") say(`${selectTeam(state, event.teamId)?.name ?? "Someone"} wins ${prizeInfo(event.prize)?.label}!`);
    else if (event.type === "bogey") say("Bogey!");
  }, [event, say, state]);

  if (showTickets) return <TicketsScreen state={state} dispatch={dispatch} onClose={() => setShowTickets(false)} />;

  const claimResult = claim?.seq != null && event && event.seq > claim.seq && (event.type === "won" || event.type === "bogey") ? event : null;
  const open = openPrizes(state);
  const call = last ? callFor(last) : null;

  return (
    <GameShell
      teamColor="#7c2d12"
      wide
      right={
        <>
          <button type="button" className="btn btn-ghost h-10 px-3 text-sm" onClick={() => setShowTickets(true)}>
            Tickets
          </button>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-6">
        <section className="card flex flex-col items-center rounded-[1.75rem] p-5 text-center sm:p-7" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-subtle">
            {last ? `Number ${state.called.length} of ${MAX_NUMBER}` : "Ready when you are"}
          </p>
          <div key={last ?? "none"} className={`housie-ball mt-4 ${last ? "anim-pop" : "housie-ball-empty"}`}>
            <span className="font-display tabular-nums">{last ?? "?"}</span>
          </div>
          <p className="mt-3 min-h-7 font-display text-lg font-bold text-accent-3">{call?.nickname ?? (last ? "\u00a0" : "")}</p>
          {state.called.length > 1 ? (
            <ol className="mt-2 flex flex-wrap justify-center gap-1.5" aria-label="Previous numbers">
              {state.called
                .slice(-6, -1)
                .reverse()
                .map((n) => (
                  <li key={n} className="housie-ball-sm tabular-nums">
                    {n}
                  </li>
                ))}
            </ol>
          ) : null}

          <div className="mt-5 grid w-full gap-2.5">
            {done ? (
              <p className="text-sm font-semibold text-muted">All 90 numbers are out.</p>
            ) : pace ? (
              <button type="button" className="btn btn-primary h-14 text-base" onClick={() => (last || playing ? setPlaying(!playing) : (setPlaying(true), callNext()))}>
                {playing ? "Pause calling" : last ? "Resume calling" : "Start calling"}
              </button>
            ) : (
              <button type="button" autoFocus className="btn btn-primary h-14 text-base" onClick={callNext}>
                {last ? "Next number" : "Call the first number"}
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary h-14 text-base font-bold"
              disabled={!last || open.length === 0}
              onClick={() => setClaim({})}
            >
              Claim a prize!
            </button>
            {pace && playing && !done ? <p className="text-xs text-subtle">A new number every {pace}s. Calling holds while a claim is checked.</p> : null}
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-label="Prizes" className="card rounded-[1.5rem] p-4 sm:p-5">
            <h2 className="px-1 font-display text-lg font-bold tracking-tight">Prizes</h2>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {selectPrizeBoard(state).map((prize) => {
                const winner = prize.claim ? selectTeam(state, prize.claim.teamId) : null;
                return (
                  <li key={prize.key} className={`housie-prize ${winner ? "is-won" : ""}`}>
                    <span className="block text-sm font-bold">{prize.label}</span>
                    <span className="block truncate text-xs" style={winner ? { color: teamText(winner.color) } : undefined}>
                      {winner ? `${winner.name} · No. ${prize.claim.ticketNo}` : `${prize.points} pts · open`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-label="Numbers called" className="card rounded-[1.5rem] p-3 sm:p-5">
            <h2 className="px-1 font-display text-lg font-bold tracking-tight">
              Board <span className="text-sm font-semibold text-subtle">· {state.called.length} called</span>
            </h2>
            <div className="housie-board mt-2">
              {Array.from({ length: MAX_NUMBER }, (_, i) => i + 1).map((n) => (
                <span key={n} className={`housie-board-cell ${calledSet.has(n) ? "is-called" : ""} ${n === last ? "is-last" : ""}`}>
                  {n}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      <Dialog open={Boolean(claim)} onClose={() => setClaim(null)} labelledBy="claim-title" accent="#b45309">
        {claimResult ? (
          <ClaimResult state={state} event={claimResult} onDone={() => setClaim(null)} />
        ) : !claim?.prize ? (
          <>
            <h2 id="claim-title" className="font-display text-2xl font-bold tracking-tight">
              Which prize?
            </h2>
            <p className="text-sm text-muted">Calling is on hold while we check.</p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5">
              {open.map((key) => {
                const prize = prizeInfo(key);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      className="btn btn-secondary h-full min-h-20 w-full flex-col items-start justify-center gap-1 px-4 py-3 text-left"
                      onClick={() => setClaim({ prize: key })}
                    >
                      <span className="font-display text-lg font-bold">{prize.label}</span>
                      <span className="text-xs font-normal text-subtle">{prize.note}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <>
            <h2 id="claim-title" className="font-display text-2xl font-bold tracking-tight">
              Who&rsquo;s claiming {prizeInfo(claim.prize).label}?
            </h2>
            <p className="text-sm text-muted">We&rsquo;ll check their tickets against the {state.called.length} numbers called.</p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5">
              {state.teams.map((team) => (
                <li key={team.id}>
                  <button
                    type="button"
                    className="btn btn-secondary h-14 w-full justify-start gap-2.5 px-3 text-left"
                    onClick={() => {
                      setClaim({ ...claim, teamId: team.id, seq });
                      dispatch({ type: ACTIONS.CLAIM, teamId: team.id, prize: claim.prize });
                    }}
                  >
                    <TeamBadge color={team.color} className="size-8 text-xs">
                      {team.name.slice(0, 1).toUpperCase()}
                    </TeamBadge>
                    <span className="truncate font-bold">{team.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex justify-between gap-3">
              <button type="button" className="btn btn-ghost h-12 px-4" onClick={() => setClaim({})}>
                Back
              </button>
              <button type="button" className="btn btn-secondary h-12 px-6" onClick={() => setClaim(null)}>
                Cancel
              </button>
            </div>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="We’ll stop calling and show who won what."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

/** What the claim check found: the winning ticket, or the player's tickets for a bogey. */
function ClaimResult({ state, event, onDone }) {
  const team = selectTeam(state, event.teamId);
  const prize = prizeInfo(event.prize);
  const called = new Set(state.called);
  const won = event.type === "won";
  const tickets = won ? [event.ticketNo] : (team?.tickets ?? []);
  return (
    <>
      <h2 id="claim-title" className={`font-display text-3xl font-extrabold tracking-tight ${won ? "" : "text-miss"}`}>
        {won ? `${team?.name} wins ${prize.label}!` : "Bogey!"}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {won
          ? `+${prize.points} points. Ticket No. ${event.ticketNo}, checked against the numbers called.`
          : `${team?.name}'s ticket${tickets.length > 1 ? "s don't" : " doesn't"} have ${prize.label} yet. Shaded numbers have been called.`}
      </p>
      <div className="mt-4 grid gap-3">
        {tickets.map((no) => (
          <Ticket key={no} ticket={makeTicket(state.seed, no)} ticketNo={no} called={called} compact />
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        <button type="button" autoFocus className="btn btn-primary h-12 px-6" onClick={onDone}>
          Keep calling
        </button>
      </div>
    </>
  );
}
