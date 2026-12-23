"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { taglineTrailStore } from "@/lib/games/tagline-trail/store";
import { ACTIONS, PHASES } from "@/lib/games/tagline-trail/engine";
import { FinalResults } from "@/components/game/FinalResults";
import { SetupScreen } from "./SetupScreen";
import { PLAY_SCREENS } from "./PlayScreens";

/** Top-level client component: restores the saved session and routes by phase. */
export function TaglineTrailGame() {
  const [state, dispatch] = useGameStore(taglineTrailStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.settings.cards} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }

  const Screen = PLAY_SCREENS[state.phase];
  if (Screen) return <Screen state={state} dispatch={dispatch} />;

  return (
    <SetupScreen
      initialTeams={state.teams}
      initialSettings={state.settings}
      onStart={(teams, settings) => dispatch({ type: ACTIONS.START_GAME, teams, settings, random: Math.random(), now: Date.now() })}
    />
  );
}
