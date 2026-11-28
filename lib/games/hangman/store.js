import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const hangmanStore = createPersistentStore({
  key: "gameadda:hangman",
  // v2: every team plays its own word (v1 shared one word between teams).
  // v3: words are worth 100 minus 10 per letter called (v2 scored letters + bonuses).
  version: 3,
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  // Feedback toasts shouldn't replay after a refresh.
  serialize: (state) => ({ ...state, lastEvent: null }),
});
