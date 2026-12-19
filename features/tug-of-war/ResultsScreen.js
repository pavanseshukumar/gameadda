"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectSide } from "@/lib/games/tug-of-war/engine";

/** The match winner, the score, and a couple of tapping stats. */
export function ResultsScreen({ state, dispatch }) {
  const champ = selectSide(state, state.winnerId);
  const [a, b] = state.sides;
  const fastest = state.fastest ? selectSide(state, state.fastest.sideId) : null;

  return (
    <GameShell teamColor={champ?.color ?? "#92400e"}>
      {champ ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Best of {state.settings.bestOf}</p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,9vw,4rem)] font-extrabold leading-none tracking-tight">
          {champ ? (
            <>
              <span style={{ color: champ.color }}>{champ.name}</span> wins!
            </>
          ) : (
            "It’s a draw!"
          )}
        </h1>
        <p className="anim-rise mt-4 font-display text-4xl font-extrabold tabular-nums">
          <span style={{ color: a.color }}>{a.wins}</span>
          <span className="mx-3 text-subtle">–</span>
          <span style={{ color: b.color }}>{b.wins}</span>
        </p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="font-display text-lg font-bold">
          Taps
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {state.sides.map((s) => (
            <li key={s.id} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate font-bold" style={{ color: s.color }}>
                {s.name}
              </span>
              <span className="shrink-0 font-display font-bold tabular-nums">{s.taps} taps</span>
            </li>
          ))}
        </ul>
        {fastest ? (
          <p className="mt-3 text-sm text-muted">
            Quickest round: <span style={{ color: fastest.color }}>{fastest.name}</span> in {(state.fastest.ms / 1000).toFixed(1)}s
          </p>
        ) : null}
      </section>

      <div className="relative mt-8">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
          Play again <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
