"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { rollCallStore } from "@/lib/games/roll-call/store";
import { ACTIONS, PHASES } from "@/lib/games/roll-call/engine";
import { FinalResults } from "@/components/game/FinalResults";
import { SetupScreen } from "./SetupScreen";
import { PlayScreen } from "./PlayScreen";
import { RoundCompleteScreen } from "./RoundCompleteScreen";

/** Top-level client component: restores the saved session and routes by phase. */
export function RollCallGame() {
  const [state, dispatch] = useGameStore(rollCallStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  switch (state.phase) {
    case PHASES.PLAYING:
      return <PlayScreen state={state} dispatch={dispatch} />;
    case PHASES.ROUND_OVER:
      return <RoundCompleteScreen state={state} dispatch={dispatch} />;
    case PHASES.FINISHED:
      return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.teams}
          initialSeconds={state.settings.turnSeconds}
          onStart={(teams, settings) => dispatch({ type: ACTIONS.START_GAME, teams, settings, random: Math.random() })}
        />
      );
  }
}
