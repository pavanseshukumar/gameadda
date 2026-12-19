"use client";

import { GameShell } from "@/components/game/GameShell";
import { ACTIONS } from "@/lib/games/finger-tangle/engine";

/** The start line: who's playing, and a reminder to lay the phone flat. */
export function ReadyScreen({ state, dispatch }) {
  const begin = () =>
    dispatch({ type: ACTIONS.BEGIN, now: Date.now(), random: Math.random(), aspect: window.innerWidth / window.innerHeight });

  return (
    <GameShell teamColor={state.players[0]?.color}>
      <section className="flex flex-1 flex-col items-center justify-center gap-5 py-4 text-center">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.settings.fingers} {state.settings.fingers === 1 ? "finger" : "fingers"} each
        </p>
        <h1 className="anim-rise font-display text-[clamp(2.2rem,10vw,3.8rem)] font-extrabold leading-[1.02] tracking-tight">Phone flat, hands ready</h1>
        <p className="anim-rise max-w-sm text-muted">Gather round. When a dot in your colour appears, put a finger on it and don’t let go.</p>
        <ul className="anim-rise flex flex-wrap justify-center gap-2" aria-label="Players">
          {state.players.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-full bg-panel px-3 py-1.5 text-sm font-bold shadow-sm">
              <span className="size-4 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              {p.name}
            </li>
          ))}
        </ul>
      </section>
      <div className="dock">
        <button type="button" autoFocus className="btn btn-primary h-16 w-full text-lg" onClick={begin}>
          Go
        </button>
      </div>
    </GameShell>
  );
}
