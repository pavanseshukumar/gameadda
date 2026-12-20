"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { dumbCharadesStore } from "@/lib/games/dumb-charades/store";
import { ACTIONS, PHASES } from "@/lib/games/dumb-charades/engine";
import { FinalResults } from "@/components/game/FinalResults";
import { SetupScreen } from "./SetupScreen";
import { TURN_SCREENS } from "./TurnScreens";

/** Top-level client component: restores the saved session and routes by phase. */
export function DumbCharadesGame() {
  const [state, dispatch] = useGameStore(dumbCharadesStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }

  const Screen = TURN_SCREENS[state.phase];
  if (Screen) return <Screen state={state} dispatch={dispatch} />;

  return (
    <SetupScreen
      initialTeams={state.teams}
      initialSettings={state.settings}
      onStart={(teams, settings) => dispatch({ type: ACTIONS.START_GAME, teams, settings })}
    />
  );
}
