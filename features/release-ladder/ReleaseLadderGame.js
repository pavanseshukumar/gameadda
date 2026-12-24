"use client";

import { filmsIn } from "@/lib/games/core/popularFilms";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { releaseLadderStore } from "@/lib/games/release-ladder/store";
import { ACTIONS, PHASES } from "@/lib/games/release-ladder/engine";
import { LADDER_POOL } from "@/lib/games/release-ladder/movies";
import { FinalResults } from "@/components/game/FinalResults";
import { SetupScreen } from "./SetupScreen";
import { PlayScreen } from "./PlayScreen";
import { RevealScreen } from "./RevealScreen";

/**
 * Top-level client component: restores the saved session and routes by phase.
 * Movies (and their years) are every film of the TMDB snapshot, shipped with the app.
 */
export function ReleaseLadderGame() {
  const [state, dispatch] = useGameStore(releaseLadderStore);
  const pool = LADDER_POOL;

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  const withMovies = (action, { films }) => dispatch({ ...action, seed: Math.random(), movies: filmsIn(films, pool.movies) });

  switch (state.phase) {
    case PHASES.READY:
    case PHASES.PLAYING:
      return <PlayScreen state={state} dispatch={dispatch} />;
    case PHASES.REVEAL:
      return <RevealScreen state={state} dispatch={dispatch} onNextRound={() => withMovies({ type: ACTIONS.NEXT_ROUND }, state.settings)} />;
    case PHASES.FINISHED:
      return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
    default:
      return (
        <SetupScreen
          initialTeams={state.teams}
          initialSettings={state.settings}
          pool={pool}
          onStart={(teams, settings) => withMovies({ type: ACTIONS.START_GAME, teams, settings }, settings)}
        />
      );
  }
}
