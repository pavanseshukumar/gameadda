"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { AnswerSlots } from "@/components/game/AnswerSlots";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, BASE_POINTS, selectMovie, selectTeam } from "@/lib/games/jumble-rumble/engine";
import { answerWords } from "@/lib/games/jumble-rumble/movies";

export function RoundCompleteScreen({ state, dispatch, onNextRound }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const movie = selectMovie(state);
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;
  const words = answerWords(movie);

  return (
    <GameShell teamColor={winner?.color}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-title font-semibold">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>{result.steal ? "stole it!" : "cracked it!"}</span>
            </>
          ) : (
            state.teams.length === 1 ? "So close!" : "Nobody cracked it"
          )}
        </h1>
        {!solved ? (
          <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
            {result?.outcome === "revealed" ? "The host revealed the movie." : state.teams.length === 1 ? "Not this time. No points this round." : "The first try and the steal both missed. No points this round."}
          </p>
        ) : null}
      </section>

      <section className="card anim-rise relative mt-6 rounded-2xl p-5 sm:p-6" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-medium text-subtle">The movie was</p>
        <div className="mt-4">
          <AnswerSlots wordLengths={words.map((w) => w.length)} chars={[...words.join("")]} solved />
        </div>
        <p className="mt-5 text-center text-muted">
          <span className="font-display text-lg font-semibold text-foreground">{movie.title}</span>
          {movie.year || movie.lead ? (
            <span className="block text-sm text-subtle sm:ml-2 sm:inline">{[movie.year, movie.lead].filter(Boolean).join(" · ")}</span>
          ) : null}
        </p>
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className={`grid gap-2 text-center sm:gap-3 ${result.steal ? "grid-cols-4" : "grid-cols-3"}`}>
            <PointsCell label="Solve" value={`+${BASE_POINTS}`} />
            <PointsCell label="Hints" value={result.hintPenalty ? `−${result.hintPenalty}` : "0"} tone={result.hintPenalty ? "miss" : undefined} />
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
          onClick={onNextRound}
        >
          Next round <ArrowRightIcon size={20} />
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
