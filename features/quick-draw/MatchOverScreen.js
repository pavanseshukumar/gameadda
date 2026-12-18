"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectMatch, selectPlayer } from "@/lib/games/quick-draw/engine";

/** Who won the match, the rest of this round's draw, and who's up next. */
export function MatchOverScreen({ state, dispatch }) {
  const match = selectMatch(state);
  const winner = selectPlayer(state, match.winnerId);
  const loser = selectPlayer(state, match.winnerId === match.a ? match.b : match.a);
  const winnerWins = match.winnerId === match.a ? match.winsA : match.winsB;
  const loserWins = match.winnerId === match.a ? match.winsB : match.winsA;
  const next = state.matches[state.matchIndex + 1] ?? null;
  const roundDone = !next;
  const through = [...state.matches.map((m) => m.winnerId), ...(state.byeId ? [state.byeId] : [])].filter(Boolean);
  const final = roundDone && through.length <= 1;
  const name = (id) => selectPlayer(state, id)?.name ?? "";

  return (
    <GameShell teamColor={winner.color}>
      <Confetti />
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Round {state.round} · match {state.matchIndex + 1} of {state.matches.length}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,9vw,4rem)] font-extrabold leading-none tracking-tight">
          <span style={{ color: winner.color }}>{winner.name}</span> {final ? "is the fastest hand!" : "goes through!"}
        </h1>
        <p className="anim-rise mt-3 text-muted">
          Beat {loser.name} {winnerWins}–{loserWins}.
        </p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="draw-heading">
        <h2 id="draw-heading" className="font-display text-lg font-bold">
          Round {state.round}
        </h2>
        <ul className="mt-2 divide-y divide-line">
          {state.matches.map((m, i) => (
            <li key={`${m.a}-${m.b}`} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className={`min-w-0 truncate ${i === state.matchIndex + 1 ? "font-bold" : ""}`}>
                <span className={m.winnerId === m.a ? "font-bold" : m.winnerId ? "text-subtle line-through" : ""}>{name(m.a)}</span>
                <span className="text-subtle"> vs </span>
                <span className={m.winnerId === m.b ? "font-bold" : m.winnerId ? "text-subtle line-through" : ""}>{name(m.b)}</span>
              </span>
              <span className="shrink-0 text-sm tabular-nums text-subtle">
                {m.winnerId ? `${Math.max(m.winsA, m.winsB)}–${Math.min(m.winsA, m.winsB)}` : i === state.matchIndex + 1 ? "Up next" : "To play"}
              </span>
            </li>
          ))}
          {state.byeId ? (
            <li className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate">{name(state.byeId)}</span>
              <span className="shrink-0 text-sm text-subtle">Bye, straight through</span>
            </li>
          ) : null}
        </ul>
      </section>

      <div className="relative mt-8">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg"
          onClick={() => dispatch({ type: ACTIONS.NEXT_MATCH, random: Math.random() })}
        >
          {final ? "See the champion" : next ? `Next: ${name(next.a)} vs ${name(next.b)}` : `On to round ${state.round + 1}`} <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
