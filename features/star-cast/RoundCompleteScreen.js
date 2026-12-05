"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, START_POINTS, STEAL_START, clueText, selectMode, selectReadings, selectStars, selectTeam } from "@/lib/games/star-cast/engine";
import { GuessBoard } from "@/features/hot-and-cold/GuessBoard";

/**
 * @param {{ state: any, dispatch: Function, onNextRound: () => Promise<void>, loadingNext: boolean, error: string | null }} props
 */
export function RoundCompleteScreen({ state, dispatch, onNextRound, loadingNext, error }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const mode = selectMode(state);
  const secret = state.secret;
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;
  const solo = state.teams.length === 1;
  const shown = selectStars(state).length;
  // The whole top of the cast, with the names that were on show marked.
  const cast = secret.stars.slice(0, Math.max(shown, 5));
  const facts = [
    ["Director", clueText(secret, "director")],
    ["Music", clueText(secret, "music")],
    ["Genre", clueText(secret, "genre")],
  ].filter(([, value]) => value);
  const trail = mode.readings ? selectReadings(state).slice(0, 5) : [];

  return (
    <GameShell teamColor={winner?.color ?? "#64748b"}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,7vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>{result.steal ? "stole it!" : "got it!"}</span>
            </>
          ) : result?.outcome === "revealed" ? (
            "Round given up"
          ) : solo ? (
            "So close!"
          ) : (
            "Nobody got it"
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
          {solved
            ? `Named in ${result.seconds}s with ${shown} star${shown === 1 ? "" : "s"} showing.`
            : result?.outcome === "revealed"
              ? "You gave up on this one, so no points this round."
              : solo
                ? "Time ran out. No points this round."
                : "The first try and the steal both ran out of time. No points this round."}
        </p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 text-center sm:p-8" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">The movie was</p>
        <p className="mt-2 font-display text-[clamp(1.9rem,6vw,2.75rem)] font-extrabold leading-tight tracking-tight">{secret.title}</p>
        {secret.year ? <p className="text-muted">{secret.year}</p> : null}
        <ul className="mt-4 flex flex-wrap justify-center gap-1.5" aria-label="Cast">
          {cast.map((star, i) => (
            <li key={star.id} className={`chip px-2.5 py-1 text-xs sm:text-sm ${i < shown ? "font-semibold" : "text-muted"}`}>
              {i < shown ? <span aria-hidden="true">⭐ </span> : null}
              {star.name}
            </li>
          ))}
        </ul>
        {facts.length ? (
          <dl className="mx-auto mt-5 grid max-w-lg grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-left text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-subtle">{label}</dt>
                <dd className="min-w-0 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
            <PointsCell label={result.steal ? "Steal" : "Start"} value={`${result.steal ? STEAL_START : START_POINTS}`} />
            <PointsCell label="Help" value={result.spent ? `−${result.spent}` : "0"} tone={result.spent ? "miss" : undefined} />
            <PointsCell label="Won" value={`+${result.points}`} tone="accent" />
          </div>
          <p className="mt-2 text-center text-xs text-subtle">Help is every extra star, clue{mode.readings ? " and temperature reading" : ""} the team bought.</p>
        </section>
      ) : null}

      {trail.length ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "300ms" }} aria-labelledby="trail-heading">
          <h2 id="trail-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
            Closest guesses
          </h2>
          <GuessBoard guesses={trail} teams={state.teams} />
        </section>
      ) : null}

      <section className="relative mt-8" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
          Standings
        </h2>
        <Scoreboard variant="ranked" teams={state.teams} roundPoints={solved ? { [winner.id]: result.points } : {}} />
      </section>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-center text-sm">
          {error}
        </p>
      ) : null}

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg" onClick={onNextRound} disabled={loadingNext}>
          {loadingNext ? "Picking a movie…" : "Next round"} <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-14 px-8 text-base sm:h-16" onClick={() => setConfirmEnd(true)}>
          <FlagIcon size={18} /> Finish game
        </button>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Finish the game?"
        body="See the final standings and crown the champion."
        confirmLabel="Show results"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

function PointsCell({ label, value, tone }) {
  return (
    <div className="card rounded-2xl px-2 py-3">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${tone === "miss" ? "text-miss" : tone === "accent" ? "text-accent-3" : ""}`}>{value}</p>
    </div>
  );
}
