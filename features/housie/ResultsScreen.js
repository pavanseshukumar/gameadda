"use client";

import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { Scoreboard } from "@/components/game/Scoreboard";
import { ArrowRightIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, selectPrizeBoard, selectTeam } from "@/lib/games/housie/engine";

/** Who won what, and the standings by prize points. */
export function ResultsScreen({ state, dispatch }) {
  const board = selectPrizeBoard(state);
  const fullHouse = board.find((p) => p.key === "fullHouse")?.claim;
  const champ = fullHouse ? selectTeam(state, fullHouse.teamId) : null;

  return (
    <GameShell teamColor={champ?.color ?? "#7c2d12"}>
      {state.claims.length ? <Confetti /> : null}
      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          {state.called.length} numbers called
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.2rem,8vw,4rem)] font-extrabold leading-none tracking-tight">
          {champ ? (
            <>
              <span style={{ color: teamText(champ.color) }}>{champ.name}</span> got Full House!
            </>
          ) : (
            "That’s the game!"
          )}
        </h1>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 sm:p-7" style={{ animationDelay: "120ms" }} aria-label="Prizes">
        <ul className="divide-y divide-line">
          {board.map((prize) => {
            const winner = prize.claim ? selectTeam(state, prize.claim.teamId) : null;
            return (
              <li key={prize.key} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="font-display text-lg font-bold">{prize.label}</span>
                <span className="text-right text-sm">
                  {winner ? (
                    <>
                      <span className="font-bold" style={{ color: teamText(winner.color) }}>
                        {winner.name}
                      </span>{" "}
                      <span className="text-subtle">· after {prize.claim.after} numbers</span>
                    </>
                  ) : (
                    <span className="text-subtle">Not won</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {state.teams.length > 1 ? (
        <section className="relative mt-8" aria-labelledby="standings-heading">
          <h2 id="standings-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
            Prize points
          </h2>
          <Scoreboard variant="ranked" teams={state.teams} />
        </section>
      ) : null}

      <div className="relative mt-8">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
          New game, new tickets <ArrowRightIcon size={20} />
        </button>
      </div>
    </GameShell>
  );
}
