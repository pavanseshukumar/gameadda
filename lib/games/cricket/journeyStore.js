import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./journey";

export const journeyStore = createPersistentStore({
  key: "gameadda:jersey-journey",
  version: 1,
  played: { ids: "usedIds", one: "player", many: "players" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
