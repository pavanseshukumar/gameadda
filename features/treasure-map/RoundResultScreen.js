"use client";

import { useEffect, useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, selectPlayer, totalRounds } from "@/lib/games/treasure-map/engine";
import { EndConfirm } from "./EndConfirm";
import { Scores, clock } from "./Scores";

/** Who found it and how fast, or the hider's win. If nobody found it, the phone beeps until it's fetched. */
export function RoundResultScreen({ state, dispatch, sound }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const { last } = state;
  const hider = selectPlayer(state, last.hiderId);
  const finder = selectPlayer(state, last.finderId);
  const lost = !finder;
  // Tagged with the round, so a new unfound round beeps again.
  const [silencedRound, setSilencedRound] = useState(null);
  const beeping = lost && silencedRound !== state.round;
  const lastRound = state.round >= totalRounds(state);

  useEffect(() => {
    if (!beeping) {
      sound.keepAwake(false);
      return;
    }
    sound.beacon();
    const t = setInterval(() => sound.beacon(), 1500);
    return () => clearInterval(t);
  }, [beeping, sound]);

  return (
    <GameShell teamColor={(finder ?? hider).color} right={<EndGameButton onClick={() => setConfirmEnd(true)} />}>
      <section className="flex flex-1 flex-col items-center justify-center gap-5 py-4 text-center">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Round {state.round} of {totalRounds(state)}
        </p>
        <p className="map-x anim-rise font-display text-6xl font-extrabold" aria-hidden="true">
          {lost ? "?" : "✕"}
        </p>
        <h1 className="anim-rise font-display text-[clamp(2rem,9vw,3.4rem)] font-extrabold leading-[1.05] tracking-tight">
          {lost ? (
            <>
              Nobody found it! <span style={{ color: hider.color }}>{hider.name}</span> wins the round
            </>
          ) : (
            <>
              <span style={{ color: finder.color }}>{finder.name}</span> found it!
            </>
          )}
        </h1>
        <p className="anim-rise text-muted">
          {lost ? `+${last.points} for ${hider.name}.` : `In ${clock(last.foundAfterMs)}. +${last.points} ${last.points === 1 ? "point" : "points"}.`}
        </p>
        {beeping ? (
          <div className="map-card anim-rise w-full max-w-sm rounded-[1.5rem] px-5 py-4">
            <p className="font-semibold">The phone is beeping so you can find it.</p>
            <button type="button" className="btn btn-ghost mt-3 h-11 w-full" onClick={() => setSilencedRound(state.round)}>
              Got it back, stop beeping
            </button>
          </div>
        ) : null}
        <Scores state={state} className="anim-rise" />
      </section>

      <div className="dock">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-16 w-full text-lg"
          onClick={() => {
            setSilencedRound(state.round);
            dispatch({ type: ACTIONS.NEXT });
          }}
        >
          {lastRound ? "Final results" : "Next round"} <ArrowRightIcon size={20} />
        </button>
      </div>

      <EndConfirm open={confirmEnd} onClose={() => setConfirmEnd(false)} dispatch={dispatch} />
    </GameShell>
  );
}
