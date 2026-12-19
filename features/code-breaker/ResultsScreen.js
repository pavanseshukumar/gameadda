"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer, selectStandings } from "@/lib/games/code-breaker/engine";
import { Peg } from "./Peg";

/** Race: the winner and everyone's cracks. Together: how many codes the group cracked. */
export function ResultsScreen({ state, dispatch }) {
  const race = state.settings.mode === "race";
  const champ = selectPlayer(state, state.winnerId);
  const cracked = state.history.filter((h) => h.cracked);
  const avg = cracked.length ? (cracked.reduce((n, h) => n + h.used, 0) / cracked.length).toFixed(1) : null;

  let headline;
  if (race) {
    headline = champ ? (
      <>
        <span style={{ color: champ.color }}>{champ.name}</span> wins!
      </>
    ) : (
      "It’s a tie!"
    );
  } else headline = `${cracked.length} of ${state.history.length} cracked`;

  return (
    <GameShell teamColor={champ?.color ?? "#4f46e5"}>
      {champ || (!race && cracked.length && cracked.length === state.history.length) ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.history.length} {state.history.length === 1 ? "code" : "codes"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,9vw,3.8rem)] font-extrabold leading-none tracking-tight">{headline}</h1>
        {avg ? <p className="anim-rise mt-3 text-muted">Average {avg} guesses per crack.</p> : null}
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="codes-heading">
        <h2 id="codes-heading" className="font-display text-lg font-bold">
          {race ? "Standings" : "The codes"}
        </h2>
        {race ? (
          <ol className="mt-2 divide-y divide-line">
            {selectStandings(state).map((p, i) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate font-bold">
                  <span className="mr-2 text-subtle tabular-nums">{i + 1}.</span>
                  <span style={{ color: p.color }}>{p.name}</span>
                </span>
                <span className="shrink-0 text-sm">
                  <span className="font-display font-bold tabular-nums">
                    {p.wins} {p.wins === 1 ? "crack" : "cracks"}
                  </span>
                  <span className="ml-2 text-subtle tabular-nums">{p.guesses} guesses</span>
                </span>
              </li>
            ))}
          </ol>
        ) : null}
        <ol className={`divide-y divide-line ${race ? "mt-4 border-t border-line" : "mt-2"}`}>
          {state.history.map((h, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-2.5">
              <span className="flex gap-1">
                {h.code.map((c, j) => (
                  <Peg key={j} index={c} size="sm" />
                ))}
              </span>
              <span className="text-sm text-subtle">
                {h.cracked ? `${h.used} ${h.used === 1 ? "guess" : "guesses"}${h.crackerId ? ` · ${selectPlayer(state, h.crackerId)?.name}` : ""}` : "not cracked"}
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
