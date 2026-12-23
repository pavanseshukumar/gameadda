"use client";

import { useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Lives } from "@/features/pass-the-bomb/Lives";
import { ACTIONS, PHASES, selectPlayer } from "@/lib/games/steady-hands/engine";
import { askForTilt } from "./tilt";

/** Between runs: who starts, everyone's lives, and (after a fall) who dropped it. */
export function ReadyScreen({ state, dispatch, beeps, noSensor, onSensorOk }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [denied, setDenied] = useState(false);
  const holder = selectPlayer(state, state.holderId);
  const fall = state.phase === PHASES.FALLEN ? state.lastFall : null;
  const dropped = fall ? selectPlayer(state, fall.playerId) : null;

  const go = async () => {
    beeps.unlock();
    const ok = await askForTilt();
    setDenied(!ok);
    if (!ok) return;
    onSensorOk();
    dispatch({ type: ACTIONS.GO, now: Date.now(), random: Math.random() });
  };

  return (
    <GameShell teamColor={(dropped ?? holder).color} right={<EndGameButton onClick={() => setConfirmEnd(true)} />}>
      <section className="flex flex-1 flex-col items-center justify-center gap-5 py-4 text-center">
        {fall ? (
          <>
            <p className="marble-oops anim-rise text-5xl" aria-hidden="true">
              ●
            </p>
            <h1 className="anim-rise font-display text-[clamp(2rem,9vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight">
              <span style={{ color: dropped.color }}>{dropped.name}</span> {fall.out ? "is out!" : "dropped it!"}
            </h1>
            <p className="anim-rise max-w-sm text-muted">
              {fall.duringHandoff ? "It rolled out during the pass, so it’s on the passer. " : ""}
              {fall.out ? "No lives left." : `${dropped.lives} ${dropped.lives === 1 ? "life" : "lives"} left.`}
            </p>
          </>
        ) : (
          <>
            <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">{state.passes ? `${state.passes} passes so far` : "Get in a circle"}</p>
            <h1 className="anim-rise font-display text-[clamp(2rem,9vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight">
              <span style={{ color: holder.color }}>{holder.name}</span>, hold the phone
            </h1>
            <p className="anim-rise max-w-sm text-muted">Lay it flat on your palm, screen up. Tap Go when you’re steady. When it beeps “Pass!”, hand it to the next player.</p>
          </>
        )}

        <Lives players={state.players} maxLives={state.settings.lives} highlightId={dropped?.id ?? null} className="anim-rise w-full max-w-md" />

        {noSensor ? (
          <p className="max-w-sm rounded-2xl bg-miss/10 px-4 py-3 text-sm font-semibold text-miss" role="alert">
            This device didn’t report any tilt. Steady Hands needs a phone or tablet with a motion sensor.
          </p>
        ) : null}
        {denied ? (
          <p className="max-w-sm rounded-2xl bg-miss/10 px-4 py-3 text-sm font-semibold text-miss" role="alert">
            Motion access was turned down. Tap Go again and choose Allow.
          </p>
        ) : null}
      </section>

      <div className="dock">
        {fall ? (
          <button type="button" autoFocus className="btn btn-primary h-16 w-full text-lg" onClick={() => dispatch({ type: ACTIONS.NEXT })}>
            Next: {holder.name} starts
          </button>
        ) : (
          <button type="button" autoFocus className="btn btn-primary h-16 w-full text-lg" onClick={go}>
            Go
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="Whoever has the most lives left wins."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}
