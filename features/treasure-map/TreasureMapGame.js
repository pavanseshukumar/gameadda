"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { treasureMapStore } from "@/lib/games/treasure-map/store";
import { ACTIONS, PHASES } from "@/lib/games/treasure-map/engine";
import { SetupScreen } from "./SetupScreen";
import { ReadyScreen } from "./ReadyScreen";
import { HideScreen } from "./HideScreen";
import { HuntScreen } from "./HuntScreen";
import { RoundResultScreen } from "./RoundResultScreen";
import { ResultsScreen } from "./ResultsScreen";
import { useTreasureSound } from "./useTreasureSound";

/** Top-level client component: restores the saved session and routes by phase. */
export function TreasureMapGame() {
  const [state, dispatch] = useGameStore(treasureMapStore);
  const sound = useTreasureSound();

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
      return <ReadyScreen state={state} dispatch={dispatch} sound={sound} />;
    case PHASES.HIDING:
      return <HideScreen state={state} dispatch={dispatch} sound={sound} />;
    case PHASES.HUNTING:
      return <HuntScreen state={state} dispatch={dispatch} sound={sound} />;
    case PHASES.RESULT:
      return <RoundResultScreen state={state} dispatch={dispatch} sound={sound} />;
    case PHASES.FINISHED:
      return <ResultsScreen state={state} dispatch={dispatch} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.players}
          initialSettings={state.settings}
          onStart={(players, settings) => dispatch({ type: ACTIONS.START_GAME, players, settings })}
        />
      );
  }
}
