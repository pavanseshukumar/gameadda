"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { SoloScore } from "@/components/game/ReadyCard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, selectActiveTeam, selectSong, selectTeam, totalTurns } from "@/lib/games/hum-it/engine";
import { SongCard } from "./SongCard";

/** @param {{ state: any, dispatch: Function }} props */
export function TurnOverScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const song = selectSong(state);
  const result = state.result;
  const hummers = selectActiveTeam(state);
  const winner = selectTeam(state, result?.teamId);
  const solo = state.teams.length === 1;
  const last = state.turnsPlayed >= totalTurns(state);

  return (
    <GameShell teamColor={winner?.color ?? "#64748b"}>
      {winner ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Song {state.turnsPlayed} of {totalTurns(state)}
        </p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,8vw,3.75rem)] font-extrabold leading-none tracking-tight">
          {result?.outcome === "guessed" ? (
            solo ? (
              "Got it!"
            ) : (
              <>
                <span style={{ color: teamText(winner.color) }}>{winner.name}</span> got it!
              </>
            )
          ) : result?.outcome === "stolen" ? (
            <>
              <span style={{ color: teamText(winner.color) }}>{winner.name}</span> stole it!
            </>
          ) : (
            "Nobody got it"
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">
          {result?.outcome === "guessed"
            ? `Named in ${result.seconds}s. +${result.points}`
            : result?.outcome === "stolen"
              ? `Stolen from ${hummers.name}. +${result.points}`
              : "That tune stays a mystery. No points."}
        </p>
      </section>

      <SongCard song={song} className="anim-rise relative mt-8" />

      <section className="relative mt-8" aria-labelledby="standings-heading">
        {solo ? (
          <SoloScore score={state.teams[0].score} />
        ) : (
          <>
            <h2 id="standings-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
              Standings
            </h2>
            <Scoreboard variant="ranked" teams={state.teams} roundPoints={winner ? { [winner.id]: result.points } : {}} />
          </>
        )}
      </section>

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg"
          onClick={() => dispatch({ type: ACTIONS.NEXT, random: Math.random() })}
        >
          {last ? "See results" : "Next song"} <ArrowRightIcon size={20} />
        </button>
        {last ? null : (
          <button type="button" className="btn btn-secondary h-14 px-8 text-base sm:h-16" onClick={() => setConfirmEnd(true)}>
            <FlagIcon size={18} /> Finish game
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Finish the game?"
        body="See the final standings and crown the champion."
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
