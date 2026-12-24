"use client";

import { teamText } from "@/lib/games/core/teams";
import { Confetti } from "@/components/game/Confetti";
import { NightActions } from "@/components/game/NightActions";
import { placesBy } from "@/lib/games/game-night/engine";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer } from "@/lib/games/pass-the-bomb/engine";
import { Lives } from "./Lives";

/** The survivor, and who blew up when. */
export function ResultsScreen({ state, dispatch }) {
  const winner = state.winnerId ? selectPlayer(state, state.winnerId) : null;
  const alive = state.players.filter((p) => p.outRound == null).sort((a, b) => b.lives - a.lives);
  const out = state.players
    .filter((p) => p.outRound != null)
    .sort((a, b) => b.outRound - a.outRound);

  return (
    <GameShell teamColor={winner?.color}>
      {winner ? <Confetti /> : null}
      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">
          {state.history.length} {state.history.length === 1 ? "bang" : "bangs"} · {state.round} {state.round === 1 ? "round" : "rounds"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-title font-semibold">
          {winner ? (
            <>
              <span style={{ color: teamText(winner.color) }}>{winner.name}</span> wins!
            </>
          ) : (
            "It’s a tie!"
          )}
        </h1>
      </section>

      <section className="anim-rise relative mt-6" style={{ animationDelay: "120ms" }} aria-labelledby="lives-left-heading">
        <h2 id="lives-left-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
          Lives left
        </h2>
        <Lives players={state.players} maxLives={state.settings.lives} />
      </section>

      {out.length ? (
        <section className="card anim-rise relative mt-6 rounded-2xl p-5 sm:p-5" style={{ animationDelay: "200ms" }} aria-labelledby="out-heading">
          <h2 id="out-heading" className="font-display text-base font-semibold">
            Blown up
          </h2>
          <ol className="mt-2 divide-y divide-line">
            {out.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="font-semibold" style={{ color: teamText(p.color) }}>
                  {p.name}
                </span>
                <span className="text-sm text-subtle">out in round {p.outRound}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <NightActions places={placesBy([...alive, ...out], (p) => (p.outRound == null ? `in ${p.lives}` : `out ${p.outRound}`))} onReplay={() => dispatch({ type: ACTIONS.NEW_GAME })}>
        <div className="relative mt-6">
          <button type="button" autoFocus className="btn btn-primary h-12 w-full text-base" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
            Play again <ArrowRightIcon size={20} />
          </button>
        </div>
      </NightActions>
    </GameShell>
  );
}
