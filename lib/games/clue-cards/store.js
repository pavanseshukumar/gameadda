import { createPersistentStore } from "../core/createPersistentStore";
import { createClueGame } from "./engine";

/** Engine + saved session for one clue-card game. */
export function withStore(key, cards, options) {
  const game = createClueGame(cards, options);
  const store = createPersistentStore({
    key,
    version: 1,
    reducer: game.reducer,
    createInitialState: game.createInitialState,
    migrate: game.migrateState,
    validate: game.isValidState,
    serialize: (state) => ({ ...state, lastEvent: null }),
  });
  return { ...game, store };
}
