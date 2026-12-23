"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { passTheBombStore } from "@/lib/games/pass-the-bomb/store";
import { ACTIONS, PHASES } from "@/lib/games/pass-the-bomb/engine";
import { SetupScreen } from "./SetupScreen";
import { PlayScreen } from "./PlayScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function PassTheBombGame() {
  const [state, dispatch] = useGameStore(passTheBombStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.SETUP:
      return (
        <SetupScreen
          initialTeams={state.players}
          initialSettings={state.settings}
          onStart={(players, settings) => dispatch({ type: ACTIONS.START_GAME, players, settings, random: Math.random() })}
        />
      );
    case PHASES.FINISHED:
      return <ResultsScreen state={state} dispatch={dispatch} />;
    default:
      return <PlayScreen state={state} dispatch={dispatch} />;
  }
}
