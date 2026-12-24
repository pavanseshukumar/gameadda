import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const oddOneOutStore = createPersistentStore({
  key: "gameadda:odd-one-out",
  version: 1,
  played: { ids: "usedLinkIds", one: "puzzle", many: "puzzles" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
