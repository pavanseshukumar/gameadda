"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { stopAtTenStore } from "@/lib/games/stop-at-ten/store";
import { ACTIONS, PHASES } from "@/lib/games/stop-at-ten/engine";
import { SetupScreen } from "./SetupScreen";
import { TurnScreen } from "./TurnScreen";
import { RevealScreen } from "./RevealScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function StopAtTenGame() {
  const [state, dispatch] = useGameStore(stopAtTenStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.TURN:
      return <TurnScreen state={state} dispatch={dispatch} />;
    case PHASES.REVEAL:
      return <RevealScreen state={state} dispatch={dispatch} />;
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
