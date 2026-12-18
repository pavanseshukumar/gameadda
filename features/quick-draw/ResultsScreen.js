"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer } from "@/lib/games/quick-draw/engine";

/** The champion, the fastest reactions, and every match played. */
export function ResultsScreen({ state, dispatch }) {
  const champ = selectPlayer(state, state.championId);
  const fastest = state.players.filter((p) => p.best != null).sort((a, b) => a.best - b.best);
  const name = (id) => selectPlayer(state, id)?.name ?? "";
  const rounds = [...new Set(state.results.map((r) => r.round))];

  return (
    <GameShell teamColor={champ?.color ?? "#b45309"}>
      {champ ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.results.length} {state.results.length === 1 ? "match" : "matches"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,9vw,4rem)] font-extrabold leading-none tracking-tight">
          {champ ? (
            <>
              <span style={{ color: champ.color }}>{champ.name}</span> wins!
            </>
          ) : (
            "Game over"
          )}
        </h1>
        {champ?.best != null ? <p className="anim-rise mt-3 text-muted">Fastest draw: {champ.best} ms</p> : null}
      </section>

      {fastest.length ? (
        <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="fast-heading">
          <h2 id="fast-heading" className="font-display text-lg font-bold">
            Fastest hands
          </h2>
          <ol className="mt-2 divide-y divide-line">
            {fastest.map((p, i) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate font-bold">
                  <span className="mr-2 text-subtle tabular-nums">{i + 1}.</span>
                  <span style={{ color: p.color }}>{p.name}</span>
                </span>
                <span className="shrink-0 font-display font-bold tabular-nums">{p.best} ms</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {rounds.length ? (
        <section className="card anim-rise relative mt-6 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "200ms" }} aria-labelledby="matches-heading">
          <h2 id="matches-heading" className="font-display text-lg font-bold">
            Matches
          </h2>
          {rounds.map((round) => (
            <div key={round} className="mt-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">Round {round}</p>
              <ul className="divide-y divide-line">
                {state.results
                  .filter((r) => r.round === round)
                  .map((r) => (
                    <li key={`${r.a}-${r.b}`} className="flex items-baseline justify-between gap-3 py-2">
                      <span className="min-w-0 truncate">
                        <span className="font-bold">{name(r.winnerId)}</span>
                        <span className="text-subtle"> beat </span>
                        {name(r.winnerId === r.a ? r.b : r.a)}
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-subtle">
                        {Math.max(r.winsA, r.winsB)}–{Math.min(r.winsA, r.winsB)}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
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
