"use client";

import { useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ACTIONS, selectPlayer, totalRounds } from "@/lib/games/treasure-map/engine";
import { EndConfirm } from "./EndConfirm";
import { Scores } from "./Scores";

/** Whose turn to hide, and the reminder for everyone else to look away. */
export function ReadyScreen({ state, dispatch, sound }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const hider = selectPlayer(state, state.hiderId);

  const start = () => {
    sound.unlock();
    sound.keepAwake(true);
    dispatch({ type: ACTIONS.START_HIDING, now: Date.now() });
  };

  return (
    <GameShell teamColor={hider.color} right={<EndGameButton onClick={() => setConfirmEnd(true)} />}>
      <section className="flex flex-1 flex-col items-center justify-center gap-5 py-4 text-center">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Round {state.round} of {totalRounds(state)}
        </p>
        <h1 className="anim-rise font-display text-[clamp(2.1rem,9.5vw,3.6rem)] font-extrabold leading-[1.05] tracking-tight">
          <span style={{ color: hider.color }}>{hider.name}</span> hides the treasure
        </h1>
        <div className="map-card anim-rise w-full max-w-sm rounded-[1.75rem] px-5 py-4 text-left" style={{ animationDelay: "80ms" }}>
          <p className="font-display text-lg font-bold">Everyone else</p>
          <p className="text-sm text-muted">Close your eyes, or step out of the room. Open them at the horn.</p>
          <p className="mt-3 font-display text-lg font-bold">{hider.name}</p>
          <p className="text-sm text-muted">
            Tap Start, then you have {state.settings.hideSec} seconds to hide the phone. Somewhere safe, and not muffled under a pile of cushions.
          </p>
        </div>
        <Scores state={state} className="anim-rise" />
      </section>

      <div className="dock">
        <button type="button" autoFocus className="btn btn-primary h-16 w-full text-lg" onClick={start}>
          Start hiding
        </button>
        <p className="mt-2 text-center text-xs text-subtle">Volume up, silent mode off.</p>
      </div>

      <EndConfirm open={confirmEnd} onClose={() => setConfirmEnd(false)} dispatch={dispatch} />
    </GameShell>
  );
}
