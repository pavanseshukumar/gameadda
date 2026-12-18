"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer } from "@/lib/games/pass-the-bomb/engine";
import { Lives } from "./Lives";

/** The survivor, and who blew up when. */
export function ResultsScreen({ state, dispatch }) {
  const winner = state.winnerId ? selectPlayer(state, state.winnerId) : null;
  const out = state.players
    .filter((p) => p.outRound != null)
    .sort((a, b) => b.outRound - a.outRound);

  return (
    <GameShell teamColor={winner?.color ?? "#dc2626"}>
      {winner ? <Confetti /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.history.length} {state.history.length === 1 ? "bang" : "bangs"} · {state.round} {state.round === 1 ? "round" : "rounds"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,9vw,4rem)] font-extrabold leading-none tracking-tight">
          {winner ? (
            <>
              <span style={{ color: winner.color }}>{winner.name}</span> wins!
            </>
          ) : (
            "It’s a tie!"
          )}
        </h1>
      </section>

      <section className="anim-rise relative mt-8" style={{ animationDelay: "120ms" }} aria-labelledby="lives-left-heading">
        <h2 id="lives-left-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
          Lives left
        </h2>
        <Lives players={state.players} maxLives={state.settings.lives} />
      </section>

      {out.length ? (
        <section className="card anim-rise relative mt-6 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "200ms" }} aria-labelledby="out-heading">
          <h2 id="out-heading" className="font-display text-lg font-bold">
            Blown up
          </h2>
          <ol className="mt-2 divide-y divide-line">
            {out.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="font-bold" style={{ color: p.color }}>
                  {p.name}
                </span>
                <span className="text-sm text-subtle">out in round {p.outRound}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="relative mt-8">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
          Play again <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
