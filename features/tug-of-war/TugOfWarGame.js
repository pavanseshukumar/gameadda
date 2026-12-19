"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { tugOfWarStore } from "@/lib/games/tug-of-war/store";
import { ACTIONS, PHASES } from "@/lib/games/tug-of-war/engine";
import { SetupScreen } from "./SetupScreen";
import { ArenaScreen } from "./ArenaScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function TugOfWarGame() {
  const [state, dispatch] = useGameStore(tugOfWarStore);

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
    case PHASES.PULL:
    case PHASES.POINT:
      return <ArenaScreen state={state} dispatch={dispatch} />;
    case PHASES.FINISHED:
      return <ResultsScreen state={state} dispatch={dispatch} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.sides}
          initialSettings={state.settings}
          onStart={(players, settings) => dispatch({ type: ACTIONS.START_GAME, players, settings })}
        />
      );
  }
}
