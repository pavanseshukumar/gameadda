"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, BASE_POINTS, selectTeam } from "@/lib/games/frozen-brains/engine";
import { categoryOf } from "@/lib/games/frozen-brains/puzzles";

export function RoundCompleteScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const puzzle = state.puzzle;
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;

  return (
    <GameShell teamColor={winner?.color}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">Card {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-title font-semibold">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>{result.steal ? "stole it!" : "thawed it!"}</span>
            </>
          ) : state.teams.length === 1 ? (
            "Brain freeze!"
          ) : (
            "Everyone froze"
          )}
        </h1>
        {!solved ? (
          <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
            {result?.outcome === "revealed" ? "The host revealed the answer." : "Nobody got it this time. No points this round."}
          </p>
        ) : null}
      </section>

      <section className="card anim-rise relative mt-6 rounded-2xl p-5 text-center sm:p-6" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-medium text-subtle">{categoryOf(puzzle.category).label}</p>
        <p className="mt-4 flex flex-wrap justify-center gap-2" aria-label={`Clue: ${puzzle.clue}`}>
          {puzzle.clue.split(/\s+/).map((word, i) => (
            <span key={i} className="ice-word ice-word-sm">
              {word}
            </span>
          ))}
        </p>
        <p className="mt-4 text-sm text-subtle" aria-hidden="true">
          said fast is…
        </p>
        <p className="anim-pop mt-1 font-display text-3xl font-semibold tracking-tight text-accent-2">{puzzle.answer}</p>
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className={`grid gap-2 text-center sm:gap-3 ${result.steal ? "grid-cols-4" : "grid-cols-3"}`}>
            <PointsCell label="Answer" value={`+${BASE_POINTS}`} />
            <PointsCell label="Hint" value={result.hintPenalty ? `−${result.hintPenalty}` : "0"} tone={result.hintPenalty ? "miss" : undefined} />
            <PointsCell label="Speed" value={`+${result.speedBonus}`} tone="hit" />
            {result.steal ? <PointsCell label="Steal" value="×½" tone="accent" /> : null}
          </div>
          <p className="mt-3 text-center font-display text-xl font-semibold tabular-nums">
            <span style={{ color: teamText(winner.color) }}>{winner.name}</span> +{result.points}
          </p>
        </section>
      ) : null}

      <section className="relative mt-6" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
          Standings
        </h2>
        <Scoreboard variant="ranked" teams={state.teams} roundPoints={solved ? { [winner.id]: result.points } : {}} />
      </section>

      <div className="relative mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-12 text-base sm:flex-1"
          onClick={() => dispatch({ type: ACTIONS.NEXT_ROUND, seed: Math.random(), now: Date.now() })}
        >
          Next card <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-12 px-8 text-base" onClick={() => setConfirmEnd(true)}>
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
      <p className="text-xs font-medium text-subtle">{label}</p>
      <p className={`mt-1 font-display text-xl font-semibold tabular-nums ${tone === "hit" ? "text-hit" : tone === "miss" ? "text-miss" : tone === "accent" ? "text-accent-3" : ""}`}>
        {value}
      </p>
    </div>
  );
}
