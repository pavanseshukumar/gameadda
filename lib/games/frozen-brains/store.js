import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const frozenBrainsStore = createPersistentStore({
  key: "gameadda:frozen-brains",
  version: 1,
  played: { ids: "usedPuzzleIds", one: "puzzle", many: "puzzles" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
