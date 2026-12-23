"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, averageError, selectPlayer, selectStandings } from "@/lib/games/stop-at-ten/engine";
import { seconds } from "./format";

/** The winner (or the solo verdict), then everyone's points and average miss. */
export function ResultsScreen({ state, dispatch }) {
  const standings = selectStandings(state);
  const winners = state.winnerIds.map((id) => selectPlayer(state, id)).filter(Boolean);
  const solo = state.players.length === 1;
  const champ = winners.length === 1 ? winners[0] : null;
  const me = state.players[0];
  const avg = me ? averageError(me) : null;

  let headline;
  if (solo) headline = avg == null ? "Game over" : `Off by ${seconds(avg)} s on average`;
  else if (champ) headline = (
    <>
      <span style={{ color: champ.color }}>{champ.name}</span> wins!
    </>
  );
  else headline = winners.length ? "It’s a tie!" : "Game over";

  return (
    <GameShell teamColor={champ?.color ?? me?.color ?? "#e4572e"}>
      {champ || (solo && avg != null && avg < 300) ? <Confetti count={60} /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.history.length} {state.history.length === 1 ? "round" : "rounds"}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2rem,8.5vw,3.75rem)] font-extrabold leading-tight tracking-tight">{headline}</h1>
        {solo && me ? (
          <p className="anim-rise mt-3 text-muted">
            {me.bullseyes} {me.bullseyes === 1 ? "bullseye" : "bullseyes"}
            {avg != null ? (avg < 150 ? " · a human stopwatch" : avg < 500 ? " · pretty sharp" : avg < 1200 ? " · not bad" : " · time is a mystery to you") : ""}
          </p>
        ) : null}
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="font-display text-lg font-bold">
          {solo ? "Your rounds" : "Standings"}
        </h2>
        {solo ? (
          <ol className="mt-2 divide-y divide-line">
            {state.history.map((h, i) => {
              const r = h.results[0];
              return (
                <li key={i} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="text-sm text-muted">
                    Round {i + 1} · target {seconds(h.targetMs)} s
                  </span>
                  <span className="watch-digits tabular-nums">
                    {seconds(r.elapsedMs)}
                    {r.bullseye ? " ◎" : ""}
                  </span>
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className="mt-2 divide-y divide-line">
            {standings.map((p, i) => {
              const a = averageError(p);
              return (
                <li key={p.id} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate font-bold">
                    <span className="mr-2 text-subtle tabular-nums">{i + 1}.</span>
                    <span style={{ color: p.color }}>{p.name}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="font-display font-bold tabular-nums">
                      {p.score} {p.score === 1 ? "pt" : "pts"}
                    </span>
                    <span className="ml-2 text-sm text-subtle tabular-nums">{a != null ? `off ${seconds(a)} s avg` : "no rounds"}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="relative mt-8">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
          Play again <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
