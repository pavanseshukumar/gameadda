import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const pixelPosterStore = createPersistentStore({
  key: "gameadda:pixel-poster",
  version: 1,
  played: { ids: "usedMovieIds", one: "film", many: "films" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
