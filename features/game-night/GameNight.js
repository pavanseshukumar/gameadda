"use client";

import { useGameStore } from "@/lib/games/core/useGameStore";
import { ACTIONS, PHASES } from "@/lib/games/game-night/engine";
import { nightStore } from "@/lib/games/game-night/store";
import { SetupScreen } from "./SetupScreen";
import { NightScreen } from "./NightScreen";

export function GameNight() {
  const [night, dispatch] = useGameStore(nightStore);

  if (!night) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game night…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }
  if (night.phase === PHASES.SETUP) {
    return <SetupScreen night={night} onStart={(teams, games, finale) => dispatch({ type: ACTIONS.START_NIGHT, teams, games, finale })} />;
  }
  return <NightScreen night={night} dispatch={dispatch} />;
}
