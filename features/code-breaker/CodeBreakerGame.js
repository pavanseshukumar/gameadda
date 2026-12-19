"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { codeBreakerStore } from "@/lib/games/code-breaker/store";
import { ACTIONS, PHASES } from "@/lib/games/code-breaker/engine";
import { SetupScreen } from "./SetupScreen";
import { BoardScreen } from "./BoardScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function CodeBreakerGame() {
  const [state, dispatch] = useGameStore(codeBreakerStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.PLAY:
    case PHASES.REVEAL:
      return <BoardScreen state={state} dispatch={dispatch} />;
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
