import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const releaseLadderStore = createPersistentStore({
  key: "gameadda:release-ladder",
  version: 1,
  played: { ids: "recentIds", one: "film", many: "films" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
