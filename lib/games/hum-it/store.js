import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const humItStore = createPersistentStore({
  key: "gameadda:hum-it",
  version: 1,
  played: { ids: "usedSongIds", one: "song", many: "songs" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
