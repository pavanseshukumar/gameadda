import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const missingLinkStore = createPersistentStore({
  key: "gameadda:missing-link",
  version: 1,
  played: { ids: "usedLinkIds", one: "puzzle", many: "puzzles" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
