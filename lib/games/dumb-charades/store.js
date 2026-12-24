import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const dumbCharadesStore = createPersistentStore({
  key: "gameadda:dumb-charades",
  version: 1,
  played: { ids: "usedIds", one: "film", many: "films" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
