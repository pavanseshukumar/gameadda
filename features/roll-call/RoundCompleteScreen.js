"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, selectMovie, selectTeam } from "@/lib/games/roll-call/engine";
import { CallSheet } from "./CallSheet";

/** @param {{ state: any, dispatch: Function }} props */
export function RoundCompleteScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const movie = selectMovie(state);
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;
  const solo = state.teams.length === 1;

  return (
    <GameShell teamColor={winner?.color ?? "#64748b"}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,7vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>{result.steal ? "stole it!" : "cracked it!"}</span>
            </>
          ) : result?.outcome === "revealed" ? (
            "Round given up"
          ) : solo ? (
            "So close!"
          ) : (
            "Nobody cracked it"
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
          {solved
            ? `Named in ${result.seconds}s.`
            : result?.outcome === "revealed"
              ? "You gave up on this one, so no points this round."
              : solo
                ? "Time ran out. No points this round."
                : "The first try and the steal both ran out of time. No points this round."}
        </p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 text-center sm:p-8" style={{ animationDelay: "120ms" }}>
        <CallSheet names={movie.characters} total={movie.characters.length} shown={state.names} className="mx-auto max-w-sm text-left" compact />
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">The movie was</p>
        <p className="mt-2 font-display text-[clamp(1.9rem,6vw,2.75rem)] font-extrabold leading-tight tracking-tight">{movie.title}</p>
        <p className="mt-1 text-muted">
          {movie.year} · {movie.lead}
        </p>
        <p className="mt-0.5 text-sm text-subtle">
          Directed by {movie.director}
          {movie.music ? ` · Music by ${movie.music}` : ""}
        </p>
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className={`grid gap-2 text-center sm:gap-3 ${result.steal ? "grid-cols-3" : "grid-cols-2"}`}>
            <PointsCell label={result.names === 1 ? "1 name" : `${result.names} names`} value={`+${result.worth}`} />
            <PointsCell label="Clue" value={result.cluePenalty ? `−${result.cluePenalty}` : "0"} tone={result.cluePenalty ? "miss" : undefined} />
            {result.steal ? <PointsCell label="Steal" value="×½" tone="accent" /> : null}
          </div>
          <p className="mt-3 text-center font-display text-2xl font-extrabold tabular-nums">
            <span style={{ color: teamText(winner.color) }}>{winner.name}</span> +{result.points}
          </p>
        </section>
      ) : null}

      <section className="relative mt-8" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
          Standings
        </h2>
        <Scoreboard variant="ranked" teams={state.teams} roundPoints={solved ? { [winner.id]: result.points } : {}} />
      </section>

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg"
          onClick={() => dispatch({ type: ACTIONS.NEXT_ROUND, random: Math.random() })}
        >
          Next round <ArrowRightIcon size={20} />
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
      <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${tone === "miss" ? "text-miss" : tone === "accent" ? "text-accent-3" : ""}`}>
        {value}
      </p>
    </div>
  );
}
