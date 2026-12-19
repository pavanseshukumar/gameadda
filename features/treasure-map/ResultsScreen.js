"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer, selectStandings } from "@/lib/games/treasure-map/engine";

/** The winner, then everyone's points, finds and unfound hides. */
export function ResultsScreen({ state, dispatch }) {
  const champ = selectPlayer(state, state.winnerId);
  const standings = selectStandings(state);

  return (
    <GameShell teamColor={champ?.color ?? "#0f766e"}>
      {champ ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.history.length} {state.history.length === 1 ? "round" : "rounds"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,9vw,4rem)] font-extrabold leading-none tracking-tight">
          {champ ? (
            <>
              <span style={{ color: champ.color }}>{champ.name}</span> wins!
            </>
          ) : (
            "It’s a tie!"
          )}
        </h1>
        {champ ? <p className="anim-rise mt-3 text-muted">Best treasure hunter in the house.</p> : null}
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="font-display text-lg font-bold">
          Standings
        </h2>
        <ol className="mt-2 divide-y divide-line">
          {standings.map((p, i) => (
            <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="min-w-0 truncate font-bold">
                <span className="mr-2 text-subtle tabular-nums">{i + 1}.</span>
                <span style={{ color: p.color }}>{p.name}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="font-display font-bold tabular-nums">
                  {p.score} {p.score === 1 ? "pt" : "pts"}
                </span>
                <span className="ml-2 text-sm text-subtle tabular-nums">
                  {p.finds} {p.finds === 1 ? "find" : "finds"} · {p.hides} {p.hides === 1 ? "hide" : "hides"} unfound
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="relative mt-8">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
          Play again <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
