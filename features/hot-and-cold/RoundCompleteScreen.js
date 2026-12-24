"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { RoundActions } from "@/components/game/RoundActions";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, selectRankedGuesses, selectTeam } from "@/lib/games/hot-and-cold/engine";
import { GuessBoard } from "./GuessBoard";

/**
 * @param {{ state: any, dispatch: Function, onNextRound: () => Promise<void>, loadingNext: boolean, error: string | null }} props
 */
export function RoundCompleteScreen({ state, dispatch, onNextRound, loadingNext, error }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const secret = state.secret;
  const result = state.roundResult;
  const winner = selectTeam(state, result?.winnerTeamId);
  const solved = result?.outcome === "solved" && winner;
  const star = secret.hints.find((h) => h.kind === "star")?.text;
  const facts = [
    secret.directors.length ? ["Director", secret.directors.map((p) => p.name).join(" & ")] : null,
    star ? ["Starring", star] : null,
    secret.composers.length ? ["Music", secret.composers.map((p) => p.name).join(" & ")] : null,
    secret.genres.length ? ["Genre", secret.genres.map((g) => g.name).join(", ")] : null,
  ].filter(Boolean);
  // The winning guess is already the headline; show the trail that led there.
  const trail = selectRankedGuesses(state).filter((g) => g.movie.id !== secret.id).slice(0, 5);

  return (
    <GameShell teamColor={winner?.color}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-title font-semibold">
          {solved ? (
            <>
              {winner.name} <span style={{ color: teamText(winner.color) }}>found it!</span>
            </>
          ) : result?.outcome === "timeout" ? (
            "Time’s up!"
          ) : (
            "The secret is out"
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
          {solved
            ? `On guess ${result.guessCount}, for a pot of ${result.points}.`
            : result?.outcome === "timeout"
              ? `The clock ran out after ${result.guessCount} guess${result.guessCount === 1 ? "" : "es"}. Here’s the movie.`
              : `The host revealed it after ${result?.guessCount ?? 0} guess${result?.guessCount === 1 ? "" : "es"}.`}
        </p>
      </section>

      <section className="card anim-rise relative mt-6 rounded-2xl p-5 text-center sm:p-6" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-medium text-subtle">The secret movie</p>
        <p className="mt-2 font-display text-title font-semibold">{secret.title}</p>
        {secret.year ? <p className="text-muted">{secret.year}</p> : null}
        {facts.length ? (
          <dl className="mx-auto mt-5 grid max-w-lg grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-left text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-subtle">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {trail.length ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-labelledby="trail-heading">
          <h2 id="trail-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
            Closest guesses
          </h2>
          <GuessBoard guesses={trail} teams={state.teams} />
        </section>
      ) : null}

      <section className="relative mt-6" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
          Standings
        </h2>
        <Scoreboard variant="ranked" teams={state.teams} roundPoints={solved ? { [winner.id]: result.points } : {}} />
      </section>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-center text-sm">
          {error}
        </p>
      ) : null}

      <RoundActions
        state={state}
        onNext={onNextRound}
        loading={loadingNext}
        loadingLabel="Picking a secret…"
        onFinish={() => setConfirmEnd(true)}
        onEnd={() => dispatch({ type: ACTIONS.END_GAME })}
      />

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
