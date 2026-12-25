import { createPersistentStore } from "../core/createPersistentStore";
import { findGame } from "../registry";
import { PHASES, createInitialState, isValidState, reducer } from "./engine";

/** A saved night can still have a game that has since been hidden: leave it out, and keep the score so far. */
function skipHidden(state) {
  if (!isValidState(state) || state.phase !== PHASES.PLAYING) return state;
  const played = state.results.length;
  const playable = (slug) => {
    const game = findGame(slug);
    return Boolean(game) && !game.hidden;
  };
  const games = state.games.filter((slug, i) => i < played || playable(slug));
  if (games.length === state.games.length) return state;
  const started = state.started && games[played] === state.games[played];
  if (games.length > played) return { ...state, games, started };
  return { ...state, games, started: false, phase: played ? PHASES.FINISHED : PHASES.SETUP };
}

export const nightStore = createPersistentStore({
  key: "gameadda:game-night",
  version: 1,
  reducer,
  createInitialState,
  validate: isValidState,
  migrate: skipHidden,
});
