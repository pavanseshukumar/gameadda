import { createPersistentStore } from "../core/createPersistentStore";
import { createClueGame } from "./engine";

/** Engine + saved session for one clue-card game. `noun` is what a card is: ["film", "films"]. */
export function withStore(key, cards, { noun: [one, many], ...options }) {
  const game = createClueGame(cards, options);
  const store = createPersistentStore({
    key,
    version: 1,
    played: { ids: "usedIds", one, many },
    reducer: game.reducer,
    createInitialState: game.createInitialState,
    migrate: game.migrateState,
    validate: game.isValidState,
    serialize: (state) => ({ ...state, lastEvent: null }),
  });
  return { ...game, store };
}
