"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Segmented } from "@/components/ui/Controls";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, PERFECT_BONUS, SLOT_POINTS, correctOrder, selectActiveTeam } from "@/lib/games/release-ladder/engine";

/** After lock-in: the real order with years, and which rungs the team got right. */
export function RevealScreen({ state, dispatch, onNextRound, nextLoading }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  // Which list to show: the ladder the team built, or the real release order.
  const [view, setView] = useState("yours");
  const team = selectActiveTeam(state);
  const result = state.result;
  const right = correctOrder(state.ladder);
  // Where the team put each movie, and where it really belongs (1-based).
  const placedAt = Object.fromEntries(state.ladder.map((m, i) => [m.id, i + 1]));
  const belongsAt = Object.fromEntries(right.map((m, i) => [m.id, i + 1]));
  const rows = view === "yours" ? state.ladder : right;
  const solo = state.teams.length === 1;

  const headline = result.perfect ? "Perfect ladder!" : result.correct === 0 ? "All mixed up" : `${result.correct} of ${right.length} in place`;

  return (
    <GameShell teamColor={team.color}>
      {result.perfect ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-6">
        <p className="anim-rise text-xs font-medium text-subtle">
          Round {state.round}
          {result.timedOut ? " · time ran out" : ""}
        </p>
        <h1 className="anim-rise mt-3 font-display text-title">{headline}</h1>
        <p className="anim-rise mt-3 font-display text-xl tabular-nums">
          {solo ? null : <span style={{ color: teamText(team.color) }}>{team.name} </span>}+{result.points}
        </p>
        <div className="anim-rise mt-3 flex flex-wrap justify-center gap-2 text-sm">
          <span className="chip px-3 py-1">
            {result.correct} in the right spot × {SLOT_POINTS} = <span className="font-medium tabular-nums">{result.correct * SLOT_POINTS}</span>
          </span>
          {result.perfect ? (
            <span className="chip px-3 py-1 text-hit">
              Perfect bonus <span className="font-medium tabular-nums">+{PERFECT_BONUS}</span>
            </span>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="ladder-heading" className="relative mt-6 sm:mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <h2 id="ladder-heading" className="font-display text-lg tracking-tight">
              {view === "yours" ? (solo ? "Your ladder" : `${team.name}’s ladder`) : "The correct order"}
            </h2>
            <p className="text-sm text-muted">
              {view === "yours" ? `In the order ${solo ? "you" : "they"} locked in, with each movie’s release year.` : "Oldest release at the top, newest at the bottom."}
            </p>
          </div>
          <Segmented
            label="Show"
            value={view}
            onChange={setView}
            options={[
              { value: "yours", label: solo ? "Your ladder" : "Their ladder" },
              { value: "right", label: "Correct order" },
            ]}
            className="w-full sm:w-auto sm:min-w-72"
          />
        </div>

        {/* What the colours mean. */}
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-muted">
          <span>
            <span className="font-medium text-hit">✓ Right spot</span> +{SLOT_POINTS} each
          </span>
          <span>
            <span className="font-medium text-miss">✗ Wrong spot</span> 0 · {view === "yours" ? "the number is where it really belongs" : "the number is where it was put"}
          </span>
        </p>

        <p className="ladder-end mt-3">Oldest</p>
        <ol className="ladder-list" key={view}>
          {rows.map((movie, index) => {
            const spot = index + 1;
            const hit = placedAt[movie.id] === belongsAt[movie.id];
            const other = view === "yours" ? belongsAt[movie.id] : placedAt[movie.id];
            const arrow = other < spot ? "↑" : "↓";
            return (
              <li key={movie.id} className="ladder-row card anim-rise" data-mark={hit ? "hit" : "miss"} style={{ animationDelay: `${index * 60}ms` }}>
                <span className="ladder-rung" aria-label={`Rung ${spot}`}>
                  {spot}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base leading-tight sm:text-xl">{movie.title}</span>
                  <span className="mt-0.5 block truncate text-xs sm:text-sm">
                    <span className="font-medium tabular-nums">{movie.year}</span>
                    {movie.lead ? <span className="text-muted"> · {movie.lead}</span> : null}
                  </span>
                </span>
                <span className={`shrink-0 text-right text-xs font-medium leading-tight sm:text-sm ${hit ? "text-hit" : "text-miss"}`}>
                  {hit ? (
                    <>
                      ✓ Right spot
                      <span className="block font-display text-base tabular-nums">+{SLOT_POINTS}</span>
                    </>
                  ) : (
                    <>
                      ✗ {view === "yours" ? "Belongs at" : solo ? "You put it at" : "They put it at"}
                      <span className="block font-display text-base tabular-nums">
                        #{other} {arrow}
                      </span>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="ladder-end">Newest</p>
      </section>

      {solo ? null : (
        <section className="relative mt-6" aria-labelledby="standings-heading">
          <h2 id="standings-heading" className="mb-3 px-1 font-display text-lg tracking-tight">
            Standings
          </h2>
          <Scoreboard variant="ranked" teams={state.teams} roundPoints={{ [team.id]: result.points }} />
        </section>
      )}

      <div className="relative mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" disabled={nextLoading} onClick={onNextRound}>
          Next round <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-12 px-8 text-base" onClick={() => setConfirmEnd(true)}>
          <FlagIcon size={18} /> Finish game
        </button>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Finish the game?"
        body={solo ? "See your final score." : "See the final standings and crown the champion."}
        confirmLabel="Show results"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}
