import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const castListStore = createPersistentStore({
  key: "gameadda:cast-list",
  version: 1,
  played: { ids: "usedMovieIds", one: "film", many: "films" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
