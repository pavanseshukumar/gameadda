"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { housieStore } from "@/lib/games/housie/store";
import { ACTIONS, PHASES } from "@/lib/games/housie/engine";
import { SetupScreen } from "./SetupScreen";
import { TicketsScreen } from "./TicketsScreen";
import { CallerScreen } from "./CallerScreen";
import { ResultsScreen } from "./ResultsScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function HousieGame() {
  const [state, dispatch] = useGameStore(housieStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.TICKETS:
      return <TicketsScreen state={state} dispatch={dispatch} />;
    case PHASES.CALLING:
      return <CallerScreen state={state} dispatch={dispatch} />;
    case PHASES.FINISHED:
      return <ResultsScreen state={state} dispatch={dispatch} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.teams}
          initialSettings={state.settings}
          onStart={(teams, settings) =>
            dispatch({ type: ACTIONS.START_GAME, teams, settings, seed: Math.floor(Math.random() * 2 ** 31) })
          }
        />
      );
  }
}
