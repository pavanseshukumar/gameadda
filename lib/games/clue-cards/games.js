import { createPersistentStore } from "../core/createPersistentStore";
import { createClueGame } from "./engine";
import { ALL_TITLE_CARDS } from "./titles";

/** Engine + saved session for one clue-card game. */
function withStore(key, cards) {
  const game = createClueGame(cards);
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

export const lostInTranslation = withStore("gameadda:lost-in-translation", ALL_TITLE_CARDS);
