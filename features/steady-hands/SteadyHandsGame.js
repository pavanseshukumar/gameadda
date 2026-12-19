"use client";

import { useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { steadyHandsStore } from "@/lib/games/steady-hands/store";
import { ACTIONS, PHASES } from "@/lib/games/steady-hands/engine";
import { SetupScreen } from "./SetupScreen";
import { ReadyScreen } from "./ReadyScreen";
import { LiveScreen } from "./LiveScreen";
import { ResultsScreen } from "./ResultsScreen";
import { useBeeps } from "./useBeeps";

/** Top-level client component: restores the saved session and routes by phase. */
export function SteadyHandsGame() {
  const [state, dispatch] = useGameStore(steadyHandsStore);
  const beeps = useBeeps();
  // Set when a run had to stop because the phone never reported any tilt.
  const [noSensor, setNoSensor] = useState(false);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.READY:
    case PHASES.FALLEN:
      return <ReadyScreen state={state} dispatch={dispatch} beeps={beeps} noSensor={noSensor} onSensorOk={() => setNoSensor(false)} />;
    case PHASES.LIVE:
      return <LiveScreen state={state} dispatch={dispatch} beeps={beeps} onNoSensor={() => setNoSensor(true)} />;
    case PHASES.FINISHED:
      return <ResultsScreen state={state} dispatch={dispatch} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.players}
          initialSettings={state.settings}
          onStart={(players, settings) => dispatch({ type: ACTIONS.START_GAME, players, settings, random: Math.random() })}
        />
      );
  }
}
