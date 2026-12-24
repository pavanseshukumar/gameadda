import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const tuneInStore = createPersistentStore({
  key: "gameadda:tune-in",
  version: 1,
  played: { ids: "usedSongIds", one: "song", many: "songs" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
