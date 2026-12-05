"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, ROLES, START_POINTS, STEAL_START, selectTeam } from "@/lib/games/missing-link/engine";
import { FilmTrio } from "./FilmTrio";

export function RoundCompleteScreen({ state, dispatch, onNextRound, loadingNext, error }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const puzzle = state.puzzle;
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;
  const solo = state.teams.length === 1;
  const others = puzzle.answers.filter((p) => p.id !== puzzle.link.id || p.role !== puzzle.link.role);

  return (
    <GameShell teamColor={winner?.color ?? "#64748b"}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,7vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>{result.steal ? "stole it!" : "linked it!"}</span>
            </>
          ) : result?.outcome === "revealed" ? (
            "Round given up"
          ) : solo ? (
            "So close!"
          ) : (
            "Nobody found it"
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
          {solved
            ? `${result.named.name}, in ${result.seconds}s.`
            : result?.outcome === "revealed"
              ? "You gave up on this one, so no points this round."
              : solo
                ? "Time ran out. No points this round."
                : "The first try and the steal both ran out of time. No points this round."}
        </p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 text-center sm:p-8" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">The link was</p>
        <p className="mt-2 font-display text-[clamp(1.9rem,6vw,2.75rem)] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere]">{puzzle.link.name}</p>
        <p className="text-muted">{ROLES[puzzle.link.role].text}</p>
        {others.length ? (
          <p className="mt-2 text-sm text-muted">
            Also in all three: {others.map((p) => `${p.name} (${ROLES[p.role].label.toLowerCase()})`).join(", ")}
          </p>
        ) : null}
        <div className="mt-5 text-left">
          <FilmTrio films={puzzle.films} size="sm" />
        </div>
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
            <PointsCell label={result.steal ? "Steal" : "Start"} value={`${result.steal ? STEAL_START : START_POINTS}`} />
            <PointsCell label="Help" value={result.spent ? `−${result.spent}` : "0"} tone={result.spent ? "miss" : undefined} />
            <PointsCell label="Won" value={`+${result.points}`} tone="accent" />
          </div>
          <p className="mt-2 text-center text-xs text-subtle">Help is every clue and the four names the team asked for.</p>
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
          {loadingNext ? "Finding a link…" : "Next round"} <ArrowRightIcon size={20} />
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
