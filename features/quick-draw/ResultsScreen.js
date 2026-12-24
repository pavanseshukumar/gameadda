"use client";

import { teamText } from "@/lib/games/core/teams";
import { Confetti } from "@/components/game/Confetti";
import { NightActions } from "@/components/game/NightActions";
import { placesByScore } from "@/lib/games/game-night/engine";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer, selectStandings } from "@/lib/games/quick-draw/engine";

/** The winner, then everyone's points and fastest draw. */
export function ResultsScreen({ state, dispatch }) {
  const champ = selectPlayer(state, state.winnerId);
  const standings = selectStandings(state);

  return (
    <GameShell teamColor={champ?.color}>
      {champ ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">
          {state.draws} {state.draws === 1 ? "draw" : "draws"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-title font-semibold">
          {champ ? (
            <>
              <span style={{ color: teamText(champ.color) }}>{champ.name}</span> wins!
            </>
          ) : (
            "It’s a tie!"
          )}
        </h1>
        {champ?.best != null ? <p className="anim-rise mt-3 text-muted">Fastest draw: {champ.best} ms</p> : null}
      </section>

      <section className="card anim-rise relative mt-6 rounded-2xl p-5 sm:p-5" style={{ animationDelay: "120ms" }} aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="font-display text-base font-semibold">
          Standings
        </h2>
        <ol className="mt-2 divide-y divide-line">
          {standings.map((p, i) => (
            <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="min-w-0 break-words font-semibold">
                <span className="mr-2 text-subtle tabular-nums">{i + 1}.</span>
                <span style={{ color: teamText(p.color) }}>{p.name}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="font-display font-semibold tabular-nums">
                  {p.score} {p.score === 1 ? "pt" : "pts"}
                </span>
                <span className="block text-xs text-subtle tabular-nums sm:ml-2 sm:inline sm:text-sm">{p.best != null ? `best ${p.best} ms` : "no clean draw"}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <NightActions places={placesByScore(state.players)} onReplay={() => dispatch({ type: ACTIONS.NEW_GAME })}>
        <div className="relative mt-6">
          <button type="button" autoFocus className="btn btn-primary h-12 w-full text-base" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
            Play again <ArrowRightIcon size={20} />
          </button>
        </div>
      </NightActions>
    </GameShell>
  );
}
