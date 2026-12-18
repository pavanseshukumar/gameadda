"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { quickDrawStore } from "@/lib/games/quick-draw/store";
import { ACTIONS, PHASES } from "@/lib/games/quick-draw/engine";
import { SetupScreen } from "./SetupScreen";
import { DuelScreen } from "./DuelScreen";
import { MatchOverScreen } from "./MatchOverScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function QuickDrawGame() {
  const [state, dispatch] = useGameStore(quickDrawStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.MATCH:
      return <DuelScreen state={state} dispatch={dispatch} />;
    case PHASES.MATCH_OVER:
      return <MatchOverScreen state={state} dispatch={dispatch} />;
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
