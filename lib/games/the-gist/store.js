import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const theGistStore = createPersistentStore({
  key: "gameadda:the-gist",
  version: 1,
  played: { ids: "usedMovieIds", one: "film", many: "films" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});
