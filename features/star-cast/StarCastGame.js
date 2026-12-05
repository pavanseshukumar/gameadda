"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { STORES } from "@/lib/games/star-cast/store";
import { ACTIONS, PHASES } from "@/lib/games/star-cast/engine";
import { drawStarSecret } from "@/lib/games/star-cast/pool";
import { loadHotColdPool } from "@/lib/games/hot-and-cold/pool";
import { FinalResults } from "@/components/game/FinalResults";
import { SetupScreen } from "./SetupScreen";
import { PlayScreen } from "./PlayScreen";
import { RoundCompleteScreen } from "./RoundCompleteScreen";

const NO_MOVIES = "Couldn’t load the movie list from Wikidata. Check the connection and try again.";

/** The movie pool once loaded (`null` while loading). Starts the request on mount. */
function useMoviePool() {
  const [pool, setPool] = useState(null);
  useEffect(() => {
    let alive = true;
    loadHotColdPool().then((result) => alive && setPool(result));
    return () => {
      alive = false;
    };
  }, []);
  return pool;
}

/**
 * Star Trio (`mode="trio"`) and Director's Cut (`mode="duo"`): restores the saved
 * session and routes by phase.
 * @param {{ mode: "trio" | "duo" }} props
 */
export function StarCastGame({ mode }) {
  const [state, dispatch] = useGameStore(STORES[mode]);
  const pool = useMoviePool();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  /** Pick a secret, then dispatch `type` with it. */
  const deal = async (type, extra = {}) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const drawn = await drawStarSecret({ mode, usedSecretIds: state.usedSecretIds, avoidId: state.secret?.id ?? null });
      if (drawn) dispatch({ type, ...extra, secret: drawn.secret, recycled: drawn.recycled });
      else setError(NO_MOVIES);
    } finally {
      setBusy(false);
    }
  };

  switch (state.phase) {
    case PHASES.PLAYING:
      return <PlayScreen state={state} dispatch={dispatch} pool={pool} swapping={busy} onSwap={() => deal(ACTIONS.SWAP_MOVIE)} />;
    case PHASES.ROUND_OVER:
      return <RoundCompleteScreen state={state} dispatch={dispatch} loadingNext={busy} error={error} onNextRound={() => deal(ACTIONS.NEXT_ROUND)} />;
    case PHASES.FINISHED:
      return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
    default:
      return (
        <SetupScreen
          mode={mode}
          initialTeams={state.teams}
          initialSeconds={state.settings.turnSeconds}
          pool={pool}
          starting={busy}
          error={error ?? (pool?.source === "unavailable" ? NO_MOVIES : null)}
          onStart={(teams, settings) => deal(ACTIONS.START_GAME, { teams, settings })}
        />
      );
  }
}
